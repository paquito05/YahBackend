import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Invoice } from './entities/invoice.entity';
import { Client } from './entities/client.entity';
import { ClientsController } from './controllers/client.controller';
import { ClientsService } from './services/client.service';
import { InvoicesService } from './services/invoices.service';
import { InvoicesController } from './controllers/invoce.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Client, Invoice])],
  controllers: [ClientsController, InvoicesController],
  providers: [ClientsService, InvoicesService],
  exports: [ClientsService, InvoicesService],
})
export class BillingModule {}
