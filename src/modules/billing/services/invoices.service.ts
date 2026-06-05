import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Invoice } from '../entities/invoice.entity';
import { CreateInvoiceDto } from '../dto/create-invoice.dto';
import { UpdateInvoiceDto } from '../dto/update-invoice.dto';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepo: Repository<Invoice>,
  ) {}

  async create(dto: CreateInvoiceDto) {
    const invoice = this.invoiceRepo.create(dto);
    return this.invoiceRepo.save(invoice);
  }

  findAll() {
    return this.invoiceRepo.find();
  }

  async findOne(id: number) {
    const user = await this.invoiceRepo.findOne({
      where: { id },
    });
    if (!user) throw new NotFoundException('Client not found');
    return user;
  }

  async update(id: number, dto: UpdateInvoiceDto) {
    const user = await this.findOne(id);
    Object.assign(user, dto);
    return this.invoiceRepo.save(user);
  }

  async remove(id: number) {
    const client = await this.findOne(id);
    return this.invoiceRepo.remove(client);
  }
}
