import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { Repository } from 'typeorm';
import { CashService } from '../../cashier/services/cash.service';
import { MercadoPagoChargeDto } from '../dto/mercadopago-charge.dto';
import { Order } from '../entities/order.entity';
import { Payment } from '../entities/payment.entity';
import { PaymentService } from './payment.service';

const REJECTION_MESSAGES: Record<string, string> = {
  cc_rejected_insufficient_amount:
    'Fondos insuficientes en el medio de pago.',
  cc_rejected_call_for_authorize:
    'El banco o Yape requiere autorización para completar el pago.',
  cc_rejected_bad_filled_security_code:
    'Código de seguridad (CVV / OTP) inválido o mal ingresado.',
  cc_rejected_bad_filled_date: 'Fecha de vencimiento inválida.',
  cc_rejected_bad_filled_card_number: 'Número de tarjeta inválido.',
  cc_rejected_bad_filled_other:
    'Verifica los datos ingresados e inténtalo nuevamente.',
  cc_rejected_max_attempts:
    'Se superó el límite de intentos permitidos. Intenta más tarde.',
  cc_rejected_card_disabled: 'La tarjeta se encuentra deshabilitada.',
  cc_rejected_card_type_not_allowed:
    'Este tipo de tarjeta o medio de pago no está permitido.',
  cc_rejected_duplicated_payment:
    'Ya existe un pago reciente idéntico procesado.',
  cc_rejected_blacklist: 'La operación fue rechazada por seguridad.',
  cc_rejected_high_risk: 'La operación fue rechazada por prevención de fraude.',
  cc_rejected_invalid_installments:
    'La cantidad de cuotas seleccionada no es válida.',
  cc_rejected_other_reason:
    'El pago fue rechazado por el emisor. Intenta con otro medio.',
};

@Injectable()
export class MercadoPagoGatewayService {
  private readonly logger = new Logger(MercadoPagoGatewayService.name);
  private readonly apiBaseUrl = 'https://api.mercadopago.com';

  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    private readonly cashService: CashService,
    private readonly paymentService: PaymentService,
    private readonly configService: ConfigService,
  ) {}

  getPublicConfig() {
    const publicKey = (
      this.configService.get<string>('MP_PUBLIC_KEY') || ''
    ).trim();
    const accessToken = (
      this.configService.get<string>('MP_ACCESS_TOKEN') || ''
    ).trim();
    const sandbox =
      publicKey.startsWith('TEST-') || accessToken.startsWith('TEST-');

    return {
      enabled: Boolean(publicKey && accessToken),
      publicKey,
      provider: 'MERCADOPAGO',
      currency: 'PEN',
      sandbox,
      mode: sandbox ? 'SANDBOX' : 'PRODUCTION',
    };
  }

  async processCharge(
    dto: MercadoPagoChargeDto,
    userEmail?: string,
    userCompanyId?: number,
  ) {
    const accessToken = this.getAccessToken();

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

    if (userCompanyId && Number(order.company.id) !== Number(userCompanyId)) {
      throw new ForbiddenException(
        'No tienes permiso para cobrar pedidos de otra empresa.',
      );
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

    const idempotencyKey = (dto.idempotencyKey || randomUUID()).trim();
    const existingByIdempotency = await this.paymentRepo.findOne({
      where: { idempotencyKey },
      relations: ['order'],
    });
    if (existingByIdempotency) {
      throw new ConflictException(
        'Esta solicitud de cobro ya fue procesada anteriormente.',
      );
    }

    const session = await this.cashService.getCurrentSession(order.company.id);
    if (!session) {
      throw new BadRequestException(
        'No hay una caja abierta. Debe abrir la caja para cobrar.',
      );
    }

    const amount = Number(Number(order.total || 0).toFixed(2));
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException(
        'El monto del pedido debe ser mayor a 0.',
      );
    }

    const payerEmail = (
      dto.payerEmail ||
      userEmail ||
      'cliente@yahsolutions.pe'
    ).trim();

    const paymentBody: Record<string, any> = {
      transaction_amount: amount,
      token: dto.token,
      description: `Pedido #${order.id} - ${order.company.name || 'POS YAH'}`,
      installments: dto.method === 'YAPE' ? 1 : (dto.installments ?? 1),
      payment_method_id:
        dto.method === 'YAPE' ? 'yape' : dto.paymentMethodId || undefined,
      payer: {
        email: payerEmail,
        ...(dto.identificationType && dto.identificationNumber
          ? {
              identification: {
                type: dto.identificationType,
                number: dto.identificationNumber,
              },
            }
          : {}),
      },
      external_reference: `ORDER-${order.id}`,
      metadata: {
        orderId: order.id,
        companyId: order.company.id,
        method: dto.method,
      },
    };

    if (dto.method === 'TARJETA' && dto.issuerId) {
      paymentBody.issuer_id = dto.issuerId;
    }

    const webhookUrl = (
      this.configService.get<string>('MP_WEBHOOK_URL') || ''
    ).trim();
    if (webhookUrl) {
      paymentBody.notification_url = webhookUrl;
    }

    const mpPayment = await this.createMercadoPagoPayment(
      accessToken,
      idempotencyKey,
      paymentBody,
    );

    const mpStatus = String(mpPayment?.status || '').toLowerCase();
    const statusDetail = String(mpPayment?.status_detail || '');
    const externalPaymentId = mpPayment?.id ? String(mpPayment.id) : undefined;

    if (mpStatus !== 'approved') {
      const friendlyReason = this.mapRejectionMessage(statusDetail, mpStatus);
      this.logger.warn(
        `Cobro Mercado Pago no aprobado para pedido #${order.id}: status=${mpStatus}, detail=${statusDetail}`,
      );
      throw new BadRequestException({
        message: friendlyReason,
        status: mpStatus || 'rejected',
        statusDetail,
        externalPaymentId,
      });
    }

    const rawMetadata = {
      id: mpPayment.id,
      status: mpPayment.status,
      status_detail: mpPayment.status_detail,
      payment_method_id: mpPayment.payment_method_id,
      payment_type_id: mpPayment.payment_type_id,
      installments: mpPayment.installments,
      transaction_amount: mpPayment.transaction_amount,
      currency_id: mpPayment.currency_id,
      date_approved: mpPayment.date_approved,
      live_mode: mpPayment.live_mode,
    };

    const txResult = await this.paymentService.executePaymentTransaction(
      {
        orderId: order.id,
        method: dto.method,
        amount,
        documentType: dto.documentType,
        documentNumber: dto.documentNumber,
        clientName: dto.clientName,
        whatsappNumber: dto.whatsappNumber,
        format: dto.format || 'ticket',
      },
      {
        provider: 'MERCADOPAGO',
        externalPaymentId,
        status: 'APPROVED',
        statusDetail,
        idempotencyKey,
        currency: 'PEN',
        rawMetadata,
      },
    );

    return {
      approved: true,
      provider: 'MERCADOPAGO',
      externalPaymentId,
      status: mpStatus,
      statusDetail,
      amount,
      currency: 'PEN',
      orderState: 'PAGADO',
      payment: txResult.payment,
      pdfUrl: txResult.pdfUrl,
    };
  }

  async handleWebhook(
    headers: Record<string, string | string[] | undefined>,
    query: Record<string, any>,
    body: Record<string, any>,
  ) {
    const dataIdRaw = query?.['data.id'] ?? body?.data?.id ?? query?.['id'];
    const dataId = dataIdRaw ? String(dataIdRaw).trim() : '';

    const webhookSecret = (
      this.configService.get<string>('MP_WEBHOOK_SECRET') || ''
    ).trim();

    if (webhookSecret) {
      this.verifyWebhookSignature(headers, dataId);
    }

    if (!dataId || (body?.type && body.type !== 'payment')) {
      return { received: true, ignored: true };
    }

    const accessToken = (
      this.configService.get<string>('MP_ACCESS_TOKEN') || ''
    ).trim();
    if (!accessToken) {
      return { received: true, skipped: 'missing_access_token' };
    }

    let mpPayment: any;
    try {
      mpPayment = await this.fetchMercadoPagoPayment(accessToken, dataId);
    } catch (error) {
      this.logger.warn(
        `No se pudo consultar pago Mercado Pago ${dataId} desde webhook: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      return { received: true, consulted: false };
    }

    const mpStatus = String(mpPayment?.status || '').toLowerCase();
    const externalRef = String(mpPayment?.external_reference || '');
    const orderMatch = /^ORDER-(\d+)$/.exec(externalRef);

    if (mpStatus !== 'approved' || !orderMatch) {
      return { received: true, status: mpStatus || 'ignored' };
    }

    const orderId = Number(orderMatch[1]);
    const existingByExternal = await this.paymentRepo.findOne({
      where: { externalPaymentId: String(mpPayment.id) },
    });
    const existingByOrder = await this.paymentRepo.findOne({
      where: { order: { id: orderId } },
    });

    if (existingByExternal || existingByOrder) {
      return { received: true, duplicate: true, orderId };
    }

    const order = await this.orderRepo.findOne({
      relations: ['company'],
      where: { id: orderId },
    });
    if (!order || !order.company || order.state === 'PAGADO') {
      return { received: true, orderId, alreadyHandled: true };
    }

    const session = await this.cashService.getCurrentSession(order.company.id);
    if (!session) {
      this.logger.warn(
        `Webhook aprobado para pedido #${orderId} pero no hay caja abierta en empresa #${order.company.id}`,
      );
      return { received: true, orderId, pendingCashSession: true };
    }

    const method =
      mpPayment?.payment_method_id === 'yape' ? 'YAPE' : 'TARJETA';
    const amount = Number(Number(order.total || 0).toFixed(2));

    await this.paymentService.executePaymentTransaction(
      {
        orderId,
        method,
        amount,
        format: 'ticket',
      },
      {
        provider: 'MERCADOPAGO',
        externalPaymentId: String(mpPayment.id),
        status: 'APPROVED',
        statusDetail: String(mpPayment?.status_detail || 'accredited'),
        idempotencyKey: `webhook-${mpPayment.id}`,
        currency: 'PEN',
        rawMetadata: {
          id: mpPayment.id,
          status: mpPayment.status,
          status_detail: mpPayment.status_detail,
          payment_method_id: mpPayment.payment_method_id,
          source: 'webhook',
        },
      },
    );

    return { received: true, confirmed: true, orderId };
  }

  private verifyWebhookSignature(
    headers: Record<string, string | string[] | undefined>,
    dataId: string,
  ): void {
    const secret = (
      this.configService.get<string>('MP_WEBHOOK_SECRET') || ''
    ).trim();
    const xSignatureRaw = headers['x-signature'];
    const xRequestIdRaw = headers['x-request-id'];

    const xSignature = Array.isArray(xSignatureRaw)
      ? xSignatureRaw[0]
      : xSignatureRaw;
    const xRequestId = Array.isArray(xRequestIdRaw)
      ? xRequestIdRaw[0]
      : xRequestIdRaw;

    if (!xSignature || !xRequestId || !dataId) {
      throw new UnauthorizedException(
        'Cabeceras de firma de webhook inválidas o incompletas',
      );
    }

    let ts = '';
    let v1 = '';
    for (const part of xSignature.split(',')) {
      const [key, val] = part.split('=');
      if (!key || !val) continue;
      if (key.trim() === 'ts') ts = val.trim();
      if (key.trim() === 'v1') v1 = val.trim();
    }

    if (!ts || !v1) {
      throw new UnauthorizedException('Formato x-signature inválido');
    }

    const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;
    const computed = createHmac('sha256', secret).update(manifest).digest('hex');

    const computedBuf = Buffer.from(computed, 'hex');
    const receivedBuf = Buffer.from(v1, 'hex');

    if (
      computedBuf.length !== receivedBuf.length ||
      !timingSafeEqual(computedBuf, receivedBuf)
    ) {
      throw new UnauthorizedException('Firma de webhook Mercado Pago inválida');
    }
  }

  private async createMercadoPagoPayment(
    accessToken: string,
    idempotencyKey: string,
    body: Record<string, any>,
  ) {
    let response: Response;
    try {
      response = await fetch(`${this.apiBaseUrl}/v1/payments`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(body),
      });
    } catch (error) {
      this.logger.error(
        `Error de red comunicándose con Mercado Pago: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      throw new ServiceUnavailableException(
        'No se pudo conectar con Mercado Pago. Intenta nuevamente.',
      );
    }

    const data: any = await response.json().catch(() => ({}));
    if (!response.ok) {
      const mpCause =
        Array.isArray(data?.cause) && data.cause.length > 0
          ? data.cause[0]?.description || data.cause[0]?.code
          : undefined;
      const errMsg =
        mpCause ||
        data?.message ||
        'Mercado Pago rechazó la solicitud de cobro.';
      this.logger.warn(
        `Error HTTP ${response.status} en Mercado Pago /v1/payments: ${errMsg}`,
      );
      throw new BadRequestException(errMsg);
    }

    return data;
  }

  private async fetchMercadoPagoPayment(
    accessToken: string,
    paymentId: string,
  ) {
    const response = await fetch(`${this.apiBaseUrl}/v1/payments/${paymentId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    const data: any = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.message || `HTTP ${response.status}`);
    }
    return data;
  }

  private mapRejectionMessage(statusDetail: string, status: string): string {
    if (statusDetail && REJECTION_MESSAGES[statusDetail]) {
      return REJECTION_MESSAGES[statusDetail];
    }
    if (status === 'in_process' || status === 'pending') {
      return 'El pago quedó pendiente de confirmación por la entidad financiera.';
    }
    return `El pago no fue aprobado (${statusDetail || status || 'rejected'}).`;
  }

  private getAccessToken(): string {
    const token = (
      this.configService.get<string>('MP_ACCESS_TOKEN') || ''
    ).trim();
    if (!token) {
      throw new ServiceUnavailableException(
        'Mercado Pago no está configurado en el servidor (falta MP_ACCESS_TOKEN).',
      );
    }
    return token;
  }
}
