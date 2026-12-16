import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as QRCode from 'qrcode';
import { Repository } from 'typeorm';
import { CashService } from '../../cashier/services/cash.service';
import { ConfirmYapePaymentDto } from '../dto/confirm-yape-payment.dto';
import { CreateYapeIntentDto } from '../dto/create-yape-intent.dto';
import { Order } from '../entities/order.entity';
import { Payment } from '../entities/payment.entity';
import { PaymentService } from './payment.service';

export type YapeIntentStatus = 'PENDING' | 'CONFIRMED' | 'EXPIRED' | 'CANCELLED';

interface YapePaymentIntent {
  intentId: string;
  orderId: number;
  amount: number;
  currency: 'PEN';
  referenceCode: string;
  merchantName: string;
  merchantPhone: string;
  qrDataUrl: string;
  status: YapeIntentStatus;
  signature: string;
  createdAt: string;
  expiresAt: string;
  expiresAtMs: number;
  documentType?: string;
  documentNumber?: string;
  clientName?: string;
  whatsappNumber?: string;
  format?: string;
  operationCode?: string;
  payerPhone?: string;
  confirmedAt?: string;
  paymentId?: number;
  pdfUrl?: string;
}

@Injectable()
export class YapeGatewayService {
  private readonly intents = new Map<string, YapePaymentIntent>();
  private readonly usedOperationCodes = new Set<string>();
  private cachedOfficialQrDataUrl: string | null = null;
  private cachedOfficialQrPath: string | null = null;

  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    private readonly cashService: CashService,
    private readonly paymentService: PaymentService,
    private readonly configService: ConfigService,
  ) {}

  async createIntent(dto: CreateYapeIntentDto) {
    this.expireStaleIntents();

    const order = await this.orderRepo.findOne({
      relations: ['table', 'company'],
      where: { id: dto.orderId },
    });

    if (!order) {
      throw new NotFoundException(`Pedido con id ${dto.orderId} no encontrado`);
    }

    if (!order.company) {
      throw new BadRequestException('La orden no tiene una empresa asignada.');
    }

    if (order.state === 'PAGADO') {
      throw new BadRequestException('El pedido ya fue pagado');
    }

    if (order.state === 'CANCELADO') {
      throw new BadRequestException(
        'No se puede cobrar un pedido cancelado',
      );
    }

    const existingPayment = await this.paymentRepo.findOne({
      where: { order: { id: dto.orderId } },
    });
    if (existingPayment) {
      throw new BadRequestException('El pedido ya registra un pago');
    }

    const session = await this.cashService.getCurrentSession(order.company.id);
    if (!session) {
      throw new BadRequestException(
        'No hay una caja abierta. Debe abrir la caja para cobrar con Yape.',
      );
    }

    const amount = Number(Number(order.total || 0).toFixed(2));
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException(
        'El monto del pedido debe ser mayor a 0 para cobrar con Yape.',
      );
    }

    // Cancelar cualquier intención PENDING anterior para la misma orden
    for (const existing of this.intents.values()) {
      if (existing.orderId === order.id && existing.status === 'PENDING') {
        existing.status = 'CANCELLED';
      }
    }

    const ttlSeconds = this.getTtlSeconds();
    const merchantPhone = this.getMerchantPhone();
    const merchantName = this.getMerchantName();
    const intentId = randomUUID();
    const referenceCode = `YAPE-${order.id}-${intentId.slice(0, 6).toUpperCase()}`;
    const signature = this.signIntent(intentId, order.id, amount, referenceCode);

    const qrPayload = JSON.stringify({
      provider: 'YAPE',
      merchantName,
      merchantPhone,
      amount: amount.toFixed(2),
      currency: 'PEN',
      referenceCode,
      orderId: order.id,
    });

    const qrDataUrl = await this.resolveQrDataUrl(qrPayload);

    const nowMs = Date.now();
    const expiresAtMs = nowMs + ttlSeconds * 1000;

    const intent: YapePaymentIntent = {
      intentId,
      orderId: order.id,
      amount,
      currency: 'PEN',
      referenceCode,
      merchantName,
      merchantPhone,
      qrDataUrl,
      status: 'PENDING',
      signature,
      createdAt: new Date(nowMs).toISOString(),
      expiresAt: new Date(expiresAtMs).toISOString(),
      expiresAtMs,
      documentType: dto.documentType,
      documentNumber: dto.documentNumber,
      clientName: dto.clientName,
      whatsappNumber: dto.whatsappNumber,
      format: dto.format,
    };

    this.intents.set(intentId, intent);
    return this.toPublicIntent(intent, ttlSeconds);
  }

  getIntentStatus(intentId: string) {
    this.expireStaleIntents();

    const intent = this.intents.get(intentId);
    if (!intent) {
      throw new NotFoundException('Intención de pago Yape no encontrada');
    }

    const remainingSeconds = Math.max(
      0,
      Math.ceil((intent.expiresAtMs - Date.now()) / 1000),
    );
    return this.toPublicIntent(intent, remainingSeconds);
  }

  async confirmPayment(dto: ConfirmYapePaymentDto) {
    this.expireStaleIntents();

    const intent = this.intents.get(dto.intentId);
    if (!intent) {
      throw new NotFoundException('Intención de pago Yape no encontrada');
    }

    if (intent.status === 'CONFIRMED') {
      throw new ConflictException(
        'Esta intención de pago Yape ya fue confirmada',
      );
    }

    if (
      intent.status === 'CANCELLED' ||
      intent.status === 'EXPIRED' ||
      Date.now() > intent.expiresAtMs
    ) {
      intent.status = 'EXPIRED';
      throw new BadRequestException(
        'La orden de pago Yape ha expirado. Genere un nuevo QR.',
      );
    }

    const expectedSignature = this.signIntent(
      intent.intentId,
      intent.orderId,
      intent.amount,
      intent.referenceCode,
    );
    const sigBuffer = Buffer.from(intent.signature, 'hex');
    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    if (
      sigBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(sigBuffer, expectedBuffer)
    ) {
      throw new BadRequestException(
        'Firma de intención Yape inválida',
      );
    }

    const opCode = String(dto.operationCode ?? '').trim();
    if (!/^\d{6,12}$/.test(opCode)) {
      throw new BadRequestException(
        'El código de operación Yape debe contener entre 6 y 12 dígitos numéricos',
      );
    }

    if (this.usedOperationCodes.has(opCode)) {
      throw new ConflictException(
        'El código de operación Yape ya fue utilizado en otra venta',
      );
    }

    this.usedOperationCodes.add(opCode);

    let txResult: { payment: Payment; pdfUrl: string };
    try {
      txResult = await this.paymentService.executePaymentTransaction({
        orderId: intent.orderId,
        method: 'YAPE',
        amount: intent.amount,
        documentType: dto.documentType ?? intent.documentType ?? 'BOLETA',
        documentNumber: dto.documentNumber ?? intent.documentNumber,
        clientName: dto.clientName ?? intent.clientName ?? 'Cliente Yape',
        whatsappNumber: dto.whatsappNumber ?? intent.whatsappNumber,
        format: dto.format ?? intent.format ?? 'ticket',
      });
    } catch (error) {
      this.usedOperationCodes.delete(opCode);
      throw error;
    }

    const confirmedAt = new Date().toISOString();
    intent.status = 'CONFIRMED';
    intent.operationCode = opCode;
    intent.payerPhone = dto.payerPhone;
    intent.confirmedAt = confirmedAt;
    intent.paymentId = txResult.payment?.id;
    intent.pdfUrl = txResult.pdfUrl;

    return {
      confirmed: true,
      intentId: intent.intentId,
      operationCode: opCode,
      referenceCode: intent.referenceCode,
      amount: intent.amount,
      orderState: 'PAGADO',
      payment: txResult.payment,
      pdfUrl: txResult.pdfUrl,
      confirmedAt,
    };
  }

  private toPublicIntent(
    intent: YapePaymentIntent,
    expiresInSeconds: number,
  ) {
    const { signature: _sig, expiresAtMs: _exp, ...rest } = intent;
    return {
      ...rest,
      expiresInSeconds,
    };
  }

  private signIntent(
    intentId: string,
    orderId: number,
    amount: number,
    referenceCode: string,
  ): string {
    return createHmac('sha256', this.getSecret())
      .update(`${intentId}:${orderId}:${amount.toFixed(2)}:${referenceCode}`)
      .digest('hex');
  }

  private expireStaleIntents(): void {
    const now = Date.now();
    for (const intent of this.intents.values()) {
      if (intent.status === 'PENDING' && now > intent.expiresAtMs) {
        intent.status = 'EXPIRED';
      }
    }
  }

  private async resolveQrDataUrl(qrPayload: string): Promise<string> {
    if (this.configService.get<string>('YAPE_USE_GENERATED_QR') !== 'true') {
      const configuredPath = this.configService.get<string>('YAPE_QR_IMAGE_PATH');
      const qrPath = configuredPath
        ? path.resolve(configuredPath)
        : path.resolve(process.cwd(), 'assets', 'yape-official-qr.png');

      if (this.cachedOfficialQrDataUrl && this.cachedOfficialQrPath === qrPath) {
        return this.cachedOfficialQrDataUrl;
      }

      if (fs.existsSync(qrPath)) {
        const buffer = await fs.promises.readFile(qrPath);
        const ext = path.extname(qrPath).toLowerCase();
        const mime =
          ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
        const dataUrl = `data:${mime};base64,${buffer.toString('base64')}`;
        this.cachedOfficialQrPath = qrPath;
        this.cachedOfficialQrDataUrl = dataUrl;
        return dataUrl;
      }
    }

    return QRCode.toDataURL(qrPayload, {
      width: 280,
      margin: 2,
    });
  }

  private getMerchantPhone(): string {
    return (
      this.configService.get<string>('YAPE_MERCHANT_PHONE') || '999888777'
    );
  }

  private getMerchantName(): string {
    return (
      this.configService.get<string>('YAPE_MERCHANT_NAME') ||
      'Leonardo Josue Abanto Rodriguez'
    );
  }

  private getTtlSeconds(): number {
    const parsed = Number(
      this.configService.get<string>('YAPE_INTENT_TTL_SECONDS'),
    );
    if (!Number.isFinite(parsed) || parsed < 30) {
      return 600;
    }
    return Math.floor(parsed);
  }

  private getSecret(): string {
    return (
      this.configService.get<string>('YAPE_WEBHOOK_SECRET') ||
      this.configService.get<string>('JWT_ACCESS_SECRET') ||
      'yape_secret'
    );
  }
}
