jest.mock(
  'src/modules/tables/entities/table.entity',
  () => ({ Table: class Table {} }),
  { virtual: true },
);
jest.mock('./whatsapp.service', () => ({
  WhatsappService: class WhatsappService {},
}));

import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import { CashService } from '../../cashier/services/cash.service';
import { Order } from '../entities/order.entity';
import { Payment } from '../entities/payment.entity';
import { PaymentService } from './payment.service';
import { YapeGatewayService } from './yape-gateway.service';

describe('YapeGatewayService & PaymentService Yape guard', () => {
  function createConfig(overrides: Record<string, string> = {}): ConfigService {
    const values: Record<string, string> = {
      YAPE_MERCHANT_PHONE: '987654321',
      YAPE_MERCHANT_NAME: 'Juguería Sinai',
      YAPE_INTENT_TTL_SECONDS: '600',
      YAPE_WEBHOOK_SECRET: 'test_yape_secret',
      ...overrides,
    };
    return {
      get: jest.fn((key: string) => values[key]),
    } as unknown as ConfigService;
  }

  function createService(opts?: {
    order?: any;
    existingPayment?: any;
    cashSession?: any;
  }) {
    const order =
      opts?.order === undefined
        ? {
            id: 101,
            state: 'ABIERTO',
            total: 45.5,
            company: { id: 2 },
            table: { id: 1 },
          }
        : opts.order;

    const orderRepo = {
      findOne: jest.fn(async () => order),
    } as unknown as Repository<Order>;

    const paymentRepo = {
      findOne: jest.fn(async () => opts?.existingPayment ?? null),
    } as unknown as Repository<Payment>;

    const cashService = {
      getCurrentSession: jest.fn(async () =>
        opts?.cashSession === undefined ? { id: 9, state: 'ABIERTA' } : opts.cashSession,
      ),
    } as unknown as CashService;

    const paymentService = {
      executePaymentTransaction: jest.fn(async (dto: any) => ({
        payment: { id: 55, method: dto.method, amount: dto.amount },
        pdfUrl: 'http://localhost:3003/payments/document/77/pdf',
      })),
    } as unknown as PaymentService;

    const service = new YapeGatewayService(
      orderRepo,
      paymentRepo,
      cashService,
      paymentService,
      createConfig(),
    );

    return { service, orderRepo, paymentRepo, cashService, paymentService };
  }

  it('crea intención Yape con QR dinámico en estado PENDING', async () => {
    const { service } = createService();

    const intent = await service.createIntent({
      orderId: 101,
      documentType: 'BOLETA',
      clientName: 'Leonardo',
    });

    expect(intent.orderId).toBe(101);
    expect(intent.amount).toBe(45.5);
    expect(intent.currency).toBe('PEN');
    expect(intent.status).toBe('PENDING');
    expect(intent.referenceCode).toMatch(/^YAPE-101-/);
    expect(intent.qrDataUrl).toMatch(/^data:image\/png;base64,/);
    expect(intent.merchantName).toBe('Juguería Sinai');
    expect(intent.merchantPhone).toBe('987654321');
    expect((intent as any).signature).toBeUndefined();

    const status = service.getIntentStatus(intent.intentId);
    expect(status.status).toBe('PENDING');
  });

  it('falla al iniciar Yape si el pedido no existe, ya está pagado o no hay caja abierta', async () => {
    const missingOrder = createService({ order: null });
    await expect(
      missingOrder.service.createIntent({ orderId: 999 }),
    ).rejects.toThrow(NotFoundException);

    const paidOrder = createService({
      order: { id: 102, state: 'PAGADO', total: 20, company: { id: 2 } },
    });
    await expect(
      paidOrder.service.createIntent({ orderId: 102 }),
    ).rejects.toThrow(BadRequestException);

    const closedCash = createService({ cashSession: null });
    await expect(
      closedCash.service.createIntent({ orderId: 101 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('confirma el pago Yape, ejecuta la transacción de venta y evita fraude por código duplicado', async () => {
    const { service, paymentService } = createService();

    const intent1 = await service.createIntent({
      orderId: 101,
      documentType: 'BOLETA',
      clientName: 'Cliente Prueba',
    });

    const result = await service.confirmPayment({
      intentId: intent1.intentId,
      operationCode: '84920135',
    });

    expect(result.confirmed).toBe(true);
    expect(result.orderState).toBe('PAGADO');
    expect(result.operationCode).toBe('84920135');
    expect(result.pdfUrl).toBe('http://localhost:3003/payments/document/77/pdf');
    expect(paymentService.executePaymentTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        orderId: 101,
        method: 'YAPE',
        amount: 45.5,
      }),
    );

    // Reintentar confirmar la misma intención falla
    await expect(
      service.confirmPayment({
        intentId: intent1.intentId,
        operationCode: '99911122',
      }),
    ).rejects.toThrow(ConflictException);

    // Intentar reutilizar el mismo código de operación en otra intención falla
    const intent2 = await service.createIntent({ orderId: 101 });
    await expect(
      service.confirmPayment({
        intentId: intent2.intentId,
        operationCode: '84920135',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('bloquea el registro directo de method=YAPE en PaymentService.create sin confirmación de pasarela', async () => {
    const paymentService = new PaymentService(
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as DataSource,
      {} as CashService,
    );

    await expect(
      paymentService.create({
        orderId: 1,
        method: 'YAPE',
        amount: 50,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
