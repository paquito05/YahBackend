import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Order } from '../../../modules/sales/entities/order.entity';
import { Payment } from '../../../modules/sales/entities/payment.entity';
import { CashMovement } from '../../../modules/cashier/entities/cash-movement.entity';
import { Table } from '../../../modules/tables/entities/table.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(CashMovement)
    private readonly cashMovementRepo: Repository<CashMovement>,
    @InjectRepository(Table)
    private readonly tableRepo: Repository<Table>,
  ) {}

  async getDashboardData(companyId: number, date?: Date) {
    const targetDate = date || new Date();
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    // 1. KPIs (Sales today, orders count, avg ticket)
    const todaysOrders = await this.orderRepo.find({
      where: { company: { id: companyId }, fecha: Between(startOfDay, endOfDay) },
      relations: ['payments', 'table'],
      order: { fecha: 'DESC' }
    });

    const paidOrders = todaysOrders.filter(o => o.state === 'PAGADO');
    const totalOrders = paidOrders.length;
    const totalRevenue = paidOrders.reduce((sum, o) => {
      const orderTotal = o.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? 0;
      return sum + orderTotal;
    }, 0);
    const avgTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // 2. Table Status
    const tables = await this.tableRepo.findBy({ company: { id: companyId } });
    const tableStatus = {
      available: tables.filter(t => t.state === 'available').length,
      occupied: tables.filter(t => t.state === 'occupied').length,
      reserved: tables.filter(t => t.state === 'reserved').length,
      cleaning: tables.filter(t => t.state === 'cleaning').length,
      total: tables.length
    };

    // 3. Recent Orders
    const recentOrders = todaysOrders.slice(0, 5).map(o => {
       const orderTotal = o.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? o.total ?? 0;
       return {
         id: o.id,
         tableNumber: o.table?.number || 'Sin Mesa',
         state: o.state,
         total: orderTotal,
         timeAgo: Math.floor((new Date().getTime() - new Date(o.fecha).getTime()) / 60000) // minutes ago
       };
    });

    // 4. Sales by hour
    const salesByHour = Array(24).fill(0);
    paidOrders.forEach(o => {
       const hour = new Date(o.fecha).getHours();
       const orderTotal = o.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? 0;
       salesByHour[hour] += orderTotal;
    });
    // Find max for scaling
    const maxSalesHour = Math.max(...salesByHour, 1);
    const salesByHourPercent = salesByHour.map(val => (val / maxSalesHour) * 100);

    return {
      kpis: {
        totalRevenue,
        totalOrders,
        avgTicket
      },
      tableStatus,
      recentOrders,
      salesByHourPercent
    };
  }

  /** Resumen de ventas en un rango de fechas */
  async salesSummary(companyId: number, from: Date, to: Date) {
    const orders = await this.orderRepo.find({
      where: { company: { id: companyId }, state: 'PAGADO', fecha: Between(from, to) },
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
  async salesByPaymentMethod(companyId: number, from: Date, to: Date) {
    const payments = await this.paymentRepo.find({
      where: { order: { company: { id: companyId }, state: 'PAGADO', fecha: Between(from, to) } },
      relations: ['order'],
    });

    const grouped: Record<string, number> = {};
    for (const p of payments) {
      grouped[p.method] = (grouped[p.method] ?? 0) + Number(p.amount);
    }
    return grouped;
  }

  /** Ventas agrupadas por tipo de pedido (MESA, DOMICILIO, etc.) */
  async salesByOrderType(companyId: number, from: Date, to: Date) {
    const orders = await this.orderRepo.find({
      where: { company: { id: companyId }, state: 'PAGADO', fecha: Between(from, to) },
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
  async cashMovementReport(companyId: number, from: Date, to: Date) {
    const movements = await this.cashMovementRepo.find({
      where: { cash: { company: { id: companyId } }, fecha: Between(from, to) },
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

  async getAnalyticsData(companyId: number, period: string) {
    const now = new Date();
    let startDate: Date, endDate: Date, prevStartDate: Date, prevEndDate: Date;

    if (period === 'hoy') {
      startDate = new Date(now.setHours(0, 0, 0, 0));
      endDate = new Date(now.setHours(23, 59, 59, 999));
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      prevStartDate = new Date(yesterday.setHours(0, 0, 0, 0));
      prevEndDate = new Date(yesterday.setHours(23, 59, 59, 999));
    } else if (period === 'mes') {
      const year = now.getFullYear();
      const month = now.getMonth();
      startDate = new Date(year, month, 1, 0, 0, 0, 0);
      endDate = new Date(year, month + 1, 0, 23, 59, 59, 999);
      prevStartDate = new Date(year, month - 1, 1, 0, 0, 0, 0);
      prevEndDate = new Date(year, month, 0, 23, 59, 59, 999);
    } else {
      // semana (last 7 days)
      endDate = new Date(now.setHours(23, 59, 59, 999));
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 6);
      startDate.setHours(0, 0, 0, 0);

      prevEndDate = new Date(startDate);
      prevEndDate.setMilliseconds(prevEndDate.getMilliseconds() - 1);
      prevStartDate = new Date(prevEndDate);
      prevStartDate.setDate(prevStartDate.getDate() - 6);
      prevStartDate.setHours(0, 0, 0, 0);
    }

    const currentOrders = await this.orderRepo.find({
      where: { company: { id: companyId }, state: 'PAGADO', fecha: Between(startDate, endDate) },
      relations: ['orderDetails', 'orderDetails.product', 'orderDetails.product.category', 'payments'],
      order: { fecha: 'ASC' }
    });

    const prevOrders = await this.orderRepo.find({
      where: { company: { id: companyId }, state: 'PAGADO', fecha: Between(prevStartDate, prevEndDate) },
      relations: ['payments']
    });

    const totalOrders = currentOrders.length;
    const totalRevenue = currentOrders.reduce((sum, o) => sum + (o.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? o.total ?? 0), 0);
    const avgTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const prevTotalOrders = prevOrders.length;
    const prevTotalRevenue = prevOrders.reduce((sum, o) => sum + (o.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? o.total ?? 0), 0);
    const prevAvgTicket = prevTotalOrders > 0 ? prevTotalRevenue / prevTotalOrders : 0;

    const revenueGrowth = prevTotalRevenue ? ((totalRevenue - prevTotalRevenue) / prevTotalRevenue) * 100 : (totalRevenue > 0 ? 100 : 0);
    const ordersGrowth = prevTotalOrders ? ((totalOrders - prevTotalOrders) / prevTotalOrders) * 100 : (totalOrders > 0 ? 100 : 0);
    const ticketGrowth = prevAvgTicket ? ((avgTicket - prevAvgTicket) / prevAvgTicket) * 100 : (avgTicket > 0 ? 100 : 0);

    const salesByDayData: Record<string, number> = { 'Lun': 0, 'Mar': 0, 'Mié': 0, 'Jue': 0, 'Vie': 0, 'Sáb': 0, 'Dom': 0 };
    const daysMap = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    currentOrders.forEach(o => {
      const d = daysMap[new Date(o.fecha).getDay()];
      salesByDayData[d] += (o.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? o.total ?? 0);
    });
    
    const maxDaySales = Math.max(...Object.values(salesByDayData), 1);
    const salesByDay = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => ({
      day: d,
      total: salesByDayData[d],
      percent: (salesByDayData[d] / maxDaySales) * 100
    }));

    const productsMap: Record<number, any> = {};
    currentOrders.forEach(o => {
      o.orderDetails?.forEach(det => {
        if (det.product) {
          if (!productsMap[det.product.id]) {
            productsMap[det.product.id] = { name: det.product.name, quantity: 0, revenue: 0 };
          }
          productsMap[det.product.id].quantity += det.quantity;
          productsMap[det.product.id].revenue += Number(det.subtotal || (det.quantity * det.unitPrice));
        }
      });
    });
    const topProducts = Object.values(productsMap)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
    const maxProdQuantity = Math.max(...topProducts.map(p => p.quantity), 1);
    const topProductsPercent = topProducts.map(p => ({ ...p, percent: (p.quantity / maxProdQuantity) * 100 }));

    const hoursMap: Record<number, number> = {};
    currentOrders.forEach(o => {
      const h = new Date(o.fecha).getHours();
      hoursMap[h] = (hoursMap[h] || 0) + (o.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? o.total ?? 0);
    });
    const salesPeakByHour = Object.keys(hoursMap)
      .map(h => {
        const hourNum = parseInt(h, 10);
        const label = hourNum === 12 ? '12:00 pm' : hourNum > 12 ? `${(hourNum - 12).toString().padStart(2, '0')}:00 pm` : `${hourNum.toString().padStart(2, '0')}:00 am`;
        return { hour: label, total: hoursMap[hourNum] };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);
    const maxHourSales = Math.max(...salesPeakByHour.map(h => h.total), 1);
    const salesPeakPercent = salesPeakByHour.map(h => ({ ...h, percent: (h.total / maxHourSales) * 100 }));

    const catsMap: Record<string, number> = {};
    let totalCatRevenue = 0;
    currentOrders.forEach(o => {
      o.orderDetails?.forEach(det => {
        if (det.product && det.product.category) {
          const catName = det.product.category.name;
          const rev = Number(det.subtotal || (det.quantity * det.unitPrice));
          catsMap[catName] = (catsMap[catName] || 0) + rev;
          totalCatRevenue += rev;
        }
      });
    });
    const salesByCategory = Object.keys(catsMap).map(cat => ({
      category: cat,
      percentage: totalCatRevenue > 0 ? (catsMap[cat] / totalCatRevenue) * 100 : 0
    })).sort((a,b) => b.percentage - a.percentage);

    return {
      period,
      periodLabel: period === 'hoy' ? 'Hoy' : period === 'mes' ? 'Este Mes' : 'Esta Semana',
      prevPeriodLabel: period === 'hoy' ? 'ayer' : period === 'mes' ? 'el mes pasado' : 'la semana pasada',
      prevTotalRevenue,
      prevAvgTicket,
      kpis: {
        totalRevenue,
        totalOrders,
        avgTicket,
        revenueGrowth,
        ordersGrowth,
        ticketGrowth
      },
      salesByDay,
      topProducts: topProductsPercent,
      salesPeakByHour: salesPeakPercent,
      salesByCategory
    };
  }
}
