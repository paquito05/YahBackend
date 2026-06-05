import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity';
import { CreatePaymentDto } from '../dto/create-payment.dto';
import { UpdatePaymentDto } from '../dto/update-payment.dto';
import { Table } from 'src/modules/tables/entities/table.entity';
import { Order } from '../entities/order.entity';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Table)
    private readonly tableRepo: Repository<Table>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
  ) {}

  async create(dto: CreatePaymentDto) {
    const payment = this.paymentRepo.create({
      order: { id: dto.orderId },
      method: dto.method,
      amount: dto.amount,
    });

    const order = await this.orderRepo.findOne({
      relations: ['table'],
      where: { id: dto.orderId },
    });

    if (!order)
      throw new NotFoundException(`Pedido con id ${dto.orderId} no encontrado`);

    if (Number(order.total) === dto.amount) {
      await this.orderRepo.update({ id: dto.orderId }, { state: 'PAGADO' });
    }

    if (order.table) {
      const table = await this.tableRepo.findOne({
        where: { id: order.table.id },
      });
      if (!table)
        throw new NotFoundException(
          `Mesa con id ${order.table.id} no encontrada`,
        );
      await this.tableRepo.update({ id: table.id }, { state: 'available' });
    }

    return this.paymentRepo.save(payment);
  }

  findAll() {
    return this.paymentRepo.find({ relations: ['order'] });
  }

  findByOrder(orderId: number) {
    return this.paymentRepo.find({
      where: { order: { id: orderId } },
      relations: ['order'],
    });
  }

  async findOne(id: number) {
    const payment = await this.paymentRepo.findOne({
      where: { id },
      relations: ['order'],
    });
    if (!payment)
      throw new NotFoundException(`Pago con id ${id} no encontrado`);
    return payment;
  }

  async update(id: number, dto: UpdatePaymentDto) {
    const payment = await this.findOne(id);
    Object.assign(payment, dto);
    return this.paymentRepo.save(payment);
  }

  async remove(id: number) {
    const payment = await this.findOne(id);
    return this.paymentRepo.remove(payment);
  }
}
