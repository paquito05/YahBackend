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
import { EventsGateway } from '../../websockets/events.gateway';
import { CashService } from '../../cashier/services/cash.service';
import { BadRequestException } from '@nestjs/common';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderDetail)
    private readonly orderDetailRepo: Repository<OrderDetail>,
    @InjectRepository(Table)
    private readonly TableRepo: Repository<Table>,
    private readonly eventsGateway: EventsGateway,
    private readonly cashService: CashService,
  ) {}

  async create(dto: CreateFrontOrderDto) {
    if (!dto.companyId) {
      throw new BadRequestException('El ID de la empresa es obligatorio para crear una orden.');
    }
    
    const session = await this.cashService.getCurrentSession(dto.companyId);
    if (!session) {
      throw new BadRequestException('No hay una caja abierta. Debe abrir la caja para realizar ventas.');
    }

    const order = this.orderRepo.create({
      table: dto.tableId ? { id: dto.tableId } : undefined,
      company: dto.companyId ? { id: dto.companyId } : undefined,
      user: dto.userId ? { id: dto.userId } : undefined,
      client: dto.clientId ? { id: dto.clientId } : undefined,
      clientName: dto.clientName,
      state: dto.state ?? 'ABIERTO',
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

    if (dto.tableId) {
      const table = await this.TableRepo.findOne({
        where: { id: dto.tableId },
      });

      Object.assign(table, { state: 'occupied' });
      await this.TableRepo.save(table);
    }

    if (dto.companyId) {
      this.eventsGateway.emitOrderUpdated(dto.companyId, { action: 'create', orderId: orderCreate.id });
    }

    return { message: 'Orden Creada Correctamente', id: orderCreate.id };
  }

  findAll() {
    return this.orderRepo.find({
      relations: ['table', 'user', 'orderDetails', 'payments'],
    });
  }

  async findOrderCocina(state: string, companyId?: number) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const query = this.orderRepo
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
      .orderBy('order.fecha', 'ASC');

    if (companyId) {
      query.andWhere('order.company = :companyId', { companyId });
    }
    
    console.log(query.getSql());

    return query.getMany();
  }

  async findHistory(companyId?: number, startDate?: string, endDate?: string) {
    const query = this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.table', 'table')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('order.orderDetails', 'orderDetails')
      .leftJoinAndSelect('orderDetails.product', 'product')
      .leftJoinAndSelect('order.payments', 'payments')
      .leftJoinAndSelect('order.documents', 'documents')
      .orderBy('order.fecha', 'DESC');

    if (companyId) {
      query.andWhere('order.company = :companyId', { companyId });
    }

    if (startDate && endDate) {
      const [sYear, sMonth, sDay] = startDate.split('-').map(Number);
      const start = new Date(sYear, sMonth - 1, sDay, 0, 0, 0, 0);
      
      const [eYear, eMonth, eDay] = endDate.split('-').map(Number);
      const end = new Date(eYear, eMonth - 1, eDay, 23, 59, 59, 999);
      query.andWhere('order.fecha BETWEEN :start AND :end', { start, end });
    } else {
      // Default to today
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      query.andWhere('order.fecha BETWEEN :start AND :end', { start, end });
    }

    return query.getMany();
  }

  async getCountWithState(companyId?: number) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const query = this.orderRepo
      .createQueryBuilder('order')
      .leftJoin('order.orderDetails', 'orderDetails')
      .select('orderDetails.state', 'state')
      .addSelect('COUNT(DISTINCT order.id)', 'total')
      .where('orderDetails.created_at BETWEEN :start AND :end', {
        start: startOfToday,
        end: endOfToday,
      });

    if (companyId) {
      query.andWhere('order.company = :companyId', { companyId });
    }

    return query.groupBy('orderDetails.state').getRawMany();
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

    const savedDetails = await this.orderDetailRepo.save(orderDetails);
    
    // Emit event if company info is available. We can fetch order to get company.
    const order = await this.findOne(id);
    if (order && order.company) {
      this.eventsGateway.emitOrderUpdated(order.company.id, { action: 'updateState', orderId: id });
    }

    return savedDetails;
  }

  async remove(id: number) {
    const order = await this.findOne(id);
    return this.orderRepo.remove(order);
  }
}
