import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderDetail } from '../entities/order-detail.entity';
import { CreateOrderDetailDto } from '../dto/create-order-detail.dto';
import { UpdateOrderDetailDto } from '../dto/update-order-detail.dto';
import { EventsGateway } from '../../websockets/events.gateway';

@Injectable()
export class OrderDetailService {
  constructor(
    @InjectRepository(OrderDetail)
    private readonly orderDetailRepo: Repository<OrderDetail>,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async create(dto: CreateOrderDetailDto) {
    const detail = this.orderDetailRepo.create({
      order: { id: dto.orderId },
      product: { id: dto.productId },
      quantity: dto.quantity ?? 1,
      unitPrice: dto.unitPrice ?? 0,
      state: dto.state,
      subtotal: dto.subtotal ?? (dto.quantity ?? 1) * (dto.unitPrice ?? 0),
    });
    const saved = await this.orderDetailRepo.save(detail);

    const full = await this.findOne(saved.id);
    if (full.order && full.order.company) {
      this.eventsGateway.emitOrderUpdated(full.order.company.id, {
        action: 'updateDetail',
        orderId: full.order.id,
      });
    }

    return saved;
  }

  findAll() {
    return this.orderDetailRepo.find({ relations: ['order', 'product'] });
  }

  findByOrder(orderId: number) {
    return this.orderDetailRepo.find({
      where: { order: { id: orderId } },
      relations: ['order', 'product'],
    });
  }

  async findOne(id: number) {
    const detail = await this.orderDetailRepo.findOne({
      where: { id },
      relations: ['order', 'order.company', 'product'],
    });
    if (!detail)
      throw new NotFoundException(`Detalle con id ${id} no encontrado`);
    return detail;
  }

  async update(id: number, dto: UpdateOrderDetailDto) {
    const detail = await this.findOne(id);
    Object.assign(detail, dto);
    const savedDetail = await this.orderDetailRepo.save(detail);

    if (detail.order && detail.order.company) {
      this.eventsGateway.emitOrderUpdated(detail.order.company.id, { action: 'updateDetail', orderId: detail.order.id });
    }

    return savedDetail;
  }

  async remove(id: number) {
    const detail = await this.findOne(id);
    return this.orderDetailRepo.remove(detail);
  }
}
