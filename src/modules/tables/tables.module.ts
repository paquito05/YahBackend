import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Table } from './entities/table.entity';
import { TablesController } from './controllers/table.controller';
import { TablesService } from './services/table.service';
import { OrderService } from '../sales/services/order.service';
import { Order } from '../sales/entities/order.entity';
import { Company } from '../tenant/companies/entities/company.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Table])],
  controllers: [TablesController],
  exports: [TablesService],
  providers: [TablesService],
})
export class TablesModule {}
