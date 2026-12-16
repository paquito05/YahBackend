import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrderDetail } from './entities/order-detail.entity';
import { Payment } from './entities/payment.entity';
import { Document } from './entities/document.entity';
import { WhatsappLog } from './entities/whatsapp-log.entity';
import { OrderService } from './services/order.service';
import { OrderDetailService } from './services/order-detail.service';
import { PaymentService } from './services/payment.service';
import { YapeGatewayService } from './services/yape-gateway.service';
import { MercadoPagoGatewayService } from './services/mercadopago-gateway.service';
import { OrderController } from './controllers/order.controller';
import { OrderDetailController } from './controllers/order-detail.controller';
import { PaymentController } from './controllers/payment.controller';
import { PaymentWebhookController } from './controllers/payment-webhook.controller';
import { WhatsappController } from './controllers/whatsapp.controller';
import { WhatsappService } from './services/whatsapp.service';

import { Table } from '../tables/entities/table.entity';

import { WebsocketsModule } from '../websockets/websockets.module';
import { CashierModule } from '../cashier/cashier.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderDetail, Payment, Table, Document, WhatsappLog]),
    WebsocketsModule,
    CashierModule
  ],
  controllers: [
    OrderController,
    OrderDetailController,
    PaymentController,
    PaymentWebhookController,
    WhatsappController,
  ],
  providers: [
    OrderService,
    OrderDetailService,
    PaymentService,
    YapeGatewayService,
    MercadoPagoGatewayService,
    WhatsappService,
  ],
  exports: [
    OrderService,
    OrderDetailService,
    PaymentService,
    YapeGatewayService,
    MercadoPagoGatewayService,
    WhatsappService,
  ],
})
export class SalesModule {}
