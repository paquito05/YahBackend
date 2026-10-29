import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Plan } from './entities/plan.entity';
import { CompanyPayment } from './entities/company-payment.entity';
import { Company } from '../tenant/companies/entities/company.entity';
import { PlansController } from './controllers/plans.controller';
import { SubscriptionController } from './controllers/subscription.controller';
import { SubscriptionService } from './subscription.service';

@Module({
  imports: [TypeOrmModule.forFeature([Plan, CompanyPayment, Company])],
  controllers: [PlansController, SubscriptionController],
  providers: [SubscriptionService],
  exports: [SubscriptionService],
})
export class SubscriptionModule {}