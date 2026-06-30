import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cash } from './entities/cash.entity';
import { CashMovement } from './entities/cash-movement.entity';
import { CashService } from './services/cash.service';
import { CashMovementService } from './services/cash-movement.service';
import { CashController } from './controllers/cash.controller';
import { CashMovementController } from './controllers/cash-movement.controller';
import { Order } from '../sales/entities/order.entity';
import { Payment } from '../sales/entities/payment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cash, CashMovement, Order, Payment])],
  controllers: [CashController, CashMovementController],
  providers: [CashService, CashMovementService],
  exports: [CashService, CashMovementService],
})
export class CashierModule {}
