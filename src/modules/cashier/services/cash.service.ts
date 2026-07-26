import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThanOrEqual, Repository } from 'typeorm';
import { Cash } from '../entities/cash.entity';
import { CashMovement } from '../entities/cash-movement.entity';
import { Order } from '../../sales/entities/order.entity';
import { Payment } from '../../sales/entities/payment.entity';
import { CreateCashDto } from '../dto/create-cash.dto';
import { UpdateCashDto } from '../dto/update-cash.dto';

@Injectable()
export class CashService {
  constructor(
    @InjectRepository(Cash)
    private readonly cashRepo: Repository<Cash>,
    @InjectRepository(CashMovement)
    private readonly cashMovementRepo: Repository<CashMovement>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
  ) {}

  async create(dto: CreateCashDto) {
    if (!dto.companyId) {
      throw new BadRequestException('El ID de la empresa (companyId) es requerido para abrir la caja.');
    }
    // Si ya hay una caja abierta para esta empresa, no permitir abrir otra
    const openCash = await this.cashRepo.findOne({ 
      where: { fechaCierre: IsNull(), company: { id: dto.companyId } } 
    });
    
    if (openCash) {
      throw new BadRequestException('Ya existe una caja abierta para esta empresa. Debe cerrarla antes de abrir una nueva.');
    }
    const cash = this.cashRepo.create({
      montoApertura: dto.montoApertura,
      user: { id: dto.userId } as any,
      company: { id: dto.companyId } as any,
    });
    return this.cashRepo.save(cash);
  }

  findAll(companyId?: number) {
    const whereClause = companyId ? { company: { id: companyId } } : {};
    return this.cashRepo.find({ where: whereClause, relations: ['user', 'cashMovements'] });
  }

  async findOne(id: number) {
    const cash = await this.cashRepo.findOne({
      where: { id },
      relations: ['user', 'cashMovements'],
    });
    if (!cash) throw new NotFoundException(`Caja con id ${id} no encontrada`);
    return cash;
  }

  async update(id: number, dto: UpdateCashDto) {
    const cash = await this.findOne(id);
    Object.assign(cash, dto);
    return this.cashRepo.save(cash);
  }

  async closeCash(id: number, montoCierre: number) {
    const cash = await this.findOne(id);
    cash.fechaCierre = new Date();
    cash.montoCierre = montoCierre;
    return this.cashRepo.save(cash);
  }

  async remove(id: number) {
    const cash = await this.findOne(id);
    return this.cashRepo.remove(cash);
  }

  // Métodos nuevos para el Dashboard de Caja

  async getCurrentSession(companyId: number): Promise<Cash | null> {
    if (!companyId) return null;
    return this.cashRepo.findOne({
      where: { fechaCierre: IsNull(), company: { id: companyId } },
      relations: ['user', 'cashMovements'],
    });
  }

  async registerMovement(companyId: number, type: 'INGRESO' | 'EGRESO', monto: number, descripcion: string) {
    const session = await this.getCurrentSession(companyId);
    if (!session) {
      throw new Error('No hay una caja abierta para esta empresa para registrar movimientos.');
    }

    const movement = this.cashMovementRepo.create({
      cash: session,
      type,
      monto,
      descripcion,
    });
    return this.cashMovementRepo.save(movement);
  }

  async getCurrentSessionStats(companyId: number) {
    const session = await this.getCurrentSession(companyId);
    if (!session) {
      return { isOpen: false };
    }

    // Obtener órdenes pagadas desde la apertura
    const orders = await this.orderRepo.find({
      where: {
        state: 'PAGADO',
        company: { id: companyId },
        fecha: MoreThanOrEqual(session.fechaApertura),
      },
      relations: ['payments', 'table'],
    });

    let totalSales = 0;
    let totalEfectivo = 0;
    let totalTarjeta = 0;
    let totalYape = 0;
    let totalPlin = 0;

    const formattedOrders = orders.map(order => {
      let ef = 0, ta = 0, ya = 0, pl = 0;
      order.payments.forEach(p => {
        const amt = Number(p.amount);
        totalSales += amt;
        if (p.method === 'EFECTIVO') { ef += amt; totalEfectivo += amt; }
        else if (p.method === 'TARJETA') { ta += amt; totalTarjeta += amt; }
        else if (p.method === 'YAPE') { ya += amt; totalYape += amt; }
        else if (p.method === 'PLIN') { pl += amt; totalPlin += amt; }
      });

      // Determinar método predominante para el timeline
      let mainMethod = 'Efectivo';
      let max = ef;
      if (ta > max) { mainMethod = 'Tarjeta'; max = ta; }
      if (ya > max) { mainMethod = 'Yape'; max = ya; }
      if (pl > max) { mainMethod = 'Plin'; max = pl; }

      return {
        id: order.id,
        title: order.table ? `Mesa ${order.table.number}` : 'Delivery/Llevar',
        method: mainMethod,
        time: order.fecha,
        type: 'VENTA',
        amount: ef + ta + ya + pl
      };
    });

    // Procesar Movimientos de Caja
    let totalIngresosExtra = 0;
    let totalEgresos = 0;

    const formattedMovements = session.cashMovements.map(m => {
      const amt = Number(m.monto);
      if (m.type === 'INGRESO') {
        totalIngresosExtra += amt;
      } else if (m.type === 'EGRESO') {
        totalEgresos += amt;
      }

      return {
        id: m.id,
        title: m.descripcion,
        method: 'Efectivo', // Los movimientos de caja suelen ser en efectivo
        time: m.fecha,
        type: m.type, // INGRESO o EGRESO
        amount: amt
      };
    });

    const expectedCash = Number(session.montoApertura) + totalEfectivo + totalIngresosExtra - totalEgresos;

    // Timeline ordenado por fecha descendente
    const timeline = [
      ...formattedOrders,
      ...formattedMovements,
      {
        id: 'open',
        title: 'Apertura de Caja',
        method: 'Efectivo',
        time: session.fechaApertura,
        type: 'APERTURA',
        amount: Number(session.montoApertura)
      }
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    return {
      isOpen: true,
      id: session.id,
      montoApertura: Number(session.montoApertura),
      fechaApertura: session.fechaApertura,
      stats: {
        totalSales,
        totalEfectivo,
        totalTarjeta,
        totalYape,
        totalPlin,
        totalEgresos,
        expectedCash
      },
      timeline
    };
  }
}
