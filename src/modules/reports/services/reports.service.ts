import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Order } from '../../../modules/sales/entities/order.entity';
import { Payment } from '../../../modules/sales/entities/payment.entity';
import { CashMovement } from '../../../modules/cashier/entities/cash-movement.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(CashMovement)
    private readonly cashMovementRepo: Repository<CashMovement>,
  ) {}

  /** Resumen de ventas en un rango de fechas */
  async salesSummary(from: Date, to: Date) {
    const orders = await this.orderRepo.find({
      where: { state: 'PAGADO', fecha: Between(from, to) },
      relations: ['orderDetails', 'payments'],
    });

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => {
      const orderTotal = o.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? 0;
      return sum + orderTotal;
    }, 0);

    return { from, to, totalOrders, totalRevenue };
  }

  /** Ventas agrupadas por método de pago */
  async salesByPaymentMethod(from: Date, to: Date) {
    const payments = await this.paymentRepo.find({
      where: { order: { state: 'PAGADO', fecha: Between(from, to) } },
      relations: ['order'],
    });

    const grouped: Record<string, number> = {};
    for (const p of payments) {
      grouped[p.method] = (grouped[p.method] ?? 0) + Number(p.amount);
    }
    return grouped;
  }

  /** Ventas agrupadas por tipo de pedido (MESA, DOMICILIO, etc.) */
  async salesByOrderType(from: Date, to: Date) {
    const orders = await this.orderRepo.find({
      where: { state: 'PAGADO', fecha: Between(from, to) },
      relations: ['payments'],
    });

    const grouped: Record<string, { count: number; total: number }> = {};
    for (const o of orders) {
      const total = o.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? 0;
      if (!grouped[o.type]) grouped[o.type] = { count: 0, total: 0 };
      grouped[o.type].count += 1;
      grouped[o.type].total += total;
    }
    return grouped;
  }

  /** Movimientos de caja en un rango de fechas */
  async cashMovementReport(from: Date, to: Date) {
    const movements = await this.cashMovementRepo.find({
      where: { fecha: Between(from, to) },
      relations: ['cash'],
    });

    const ingresos = movements
      .filter((m) => m.type === 'INGRESO')
      .reduce((s, m) => s + Number(m.monto), 0);

    const egresos = movements
      .filter((m) => m.type === 'EGRESO')
      .reduce((s, m) => s + Number(m.monto), 0);

    return { from, to, ingresos, egresos, balance: ingresos - egresos, movements };
  }
}
