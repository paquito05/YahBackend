import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrderDetail } from './entities/order-detail.entity';
import { Payment } from './entities/payment.entity';
import { OrderService } from './services/order.service';
import { OrderDetailService } from './services/order-detail.service';
import { PaymentService } from './services/payment.service';
import { OrderController } from './controllers/order.controller';
import { OrderDetailController } from './controllers/order-detail.controller';
import { PaymentController } from './controllers/payment.controller';

import { Table } from '../tables/entities/table.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderDetail, Payment, Table])],
  controllers: [OrderController, OrderDetailController, PaymentController],
  providers: [OrderService, OrderDetailService, PaymentService],
  exports: [OrderService, OrderDetailService, PaymentService],
})
export class SalesModule {}
