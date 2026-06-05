import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Order } from '../entities/order.entity';
import { CreateOrderDto } from '../dto/create-order.dto';
import { UpdateOrderDto } from '../dto/update-order.dto';
import { CreateFrontOrderDto } from '../dto/create-order-front';
import { OrderDetail } from '../entities/order-detail.entity';
import { Table } from 'src/modules/tables/entities/table.entity';
import { CreateOrderDetailDto } from '../dto/create-order-detail.dto';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderDetail)
    private readonly orderDetailRepo: Repository<OrderDetail>,
    @InjectRepository(Table)
    private readonly TableRepo: Repository<Table>,
  ) {}

  async create(dto: CreateFrontOrderDto) {
    const order = this.orderRepo.create({
      table: dto.tableId ? { id: dto.tableId } : undefined,
      user: dto.userId ? { id: dto.userId } : undefined,
      client: dto.clientId ? { id: dto.clientId } : undefined,
      state: dto.state ?? 'PENDIENTE',
      type: dto.type,
      total: dto.total,
    });
    const orderCreate = await this.orderRepo.save(order);

    for (const detail of dto.orderDetails) {
      const orderDetail = this.orderDetailRepo.create({
        order: orderCreate,
        product: { id: detail.productId },
        quantity: detail.quantity,
        unitPrice: detail.unitPrice,
        subtotal: detail.subtotal,
        state: detail.state ?? 'PENDIENTE',
      });

      await this.orderDetailRepo.save(orderDetail);
    }

    const table = await this.TableRepo.findOne({
      where: { id: dto.tableId },
    });

    Object.assign(table, { state: 'occupied' });
    await this.TableRepo.save(table);

    return { message: 'Orden Creada Correctamente' };
  }

  findAll() {
    return this.orderRepo.find({
      relations: ['table', 'user', 'orderDetails', 'payments'],
    });
  }

  async findOrderCocina(state: string) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    return this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.table', 'table')
      .leftJoinAndSelect('order.client', 'client')
      .innerJoinAndSelect(
        'order.orderDetails',
        'orderDetails',
        'orderDetails.state = :state AND orderDetails.created_at BETWEEN :start AND :end AND order.state = :stateOrder',
        {
          state,
          stateOrder: 'ABIERTO',
          start: startOfToday,
          end: endOfToday,
        },
      )
      .leftJoinAndSelect('orderDetails.product', 'product')
      .orderBy('order.fecha', 'ASC')
      .getMany();
  }

  async getCountWithState() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    return this.orderRepo
      .createQueryBuilder('order')
      .leftJoin('order.orderDetails', 'orderDetails')
      .select('orderDetails.state', 'state')
      .addSelect('COUNT(DISTINCT order.id)', 'total')
      .where('orderDetails.created_at BETWEEN :start AND :end', {
        start: startOfToday,
        end: endOfToday,
      })
      .groupBy('orderDetails.state')
      .getRawMany();
  }

  async findOne(id: number) {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: [
        'table',
        'user',
        'orderDetails',
        'orderDetails.product',
        'payments',
      ],
    });
    if (!order)
      throw new NotFoundException(`Pedido con id ${id} no encontrado`);
    return order;
  }

  async update(id: number, dto: CreateFrontOrderDto) {
    const order = await this.findOne(id);
    Object.assign(order, dto);
    return this.orderRepo.save(order);
  }

  async updateState(id: number, state: string) {
    const orderDetails = await this.orderDetailRepo.find({
      where: { order: { id } },
    });

    for (const detail of orderDetails) {
      if (state === 'PREPARANDO' && detail.state === 'PENDIENTE') {
        detail.state = state;
      } else if (state === 'LISTO' && detail.state === 'PREPARANDO') {
        detail.state = state;
      } else if (state === 'ENTREGADO' && detail.state === 'LISTO') {
        detail.state = state;
      } else if (state === 'CANCELADO' && detail.state !== 'ENTREGADO') {
        detail.state = state;
      }
    }

    return this.orderDetailRepo.save(orderDetails);
  }

  async remove(id: number) {
    const order = await this.findOne(id);
    return this.orderRepo.remove(order);
  }
}
