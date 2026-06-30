import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ReportsService } from '../services/reports.service';

@ApiTags('Reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Obtener datos completos para el Dashboard del POS' })
  @ApiQuery({ name: 'date', required: false, description: 'Fecha para filtrar (por defecto es hoy)' })
  getDashboardData(@Query('date') date?: string) {
    const targetDate = date ? new Date(date) : undefined;
    return this.reportsService.getDashboardData(targetDate);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Obtener datos analíticos avanzados para POS Reportes' })
  @ApiQuery({ name: 'period', required: false, description: 'Período: hoy, semana, mes' })
  getAnalyticsData(@Query('period') period?: string) {
    return this.reportsService.getAnalyticsData(period || 'semana');
  }

  @Get('sales/summary')
  @ApiOperation({ summary: 'Resumen de ventas en un rango de fechas' })
  @ApiQuery({ name: 'from', required: true, example: '2024-01-01' })
  @ApiQuery({ name: 'to', required: true, example: '2024-01-31' })
  salesSummary(@Query('from') from: string, @Query('to') to: string) {
    return this.reportsService.salesSummary(new Date(from), new Date(to));
  }

  @Get('sales/by-payment-method')
  @ApiOperation({ summary: 'Ventas agrupadas por método de pago' })
  @ApiQuery({ name: 'from', required: true, example: '2024-01-01' })
  @ApiQuery({ name: 'to', required: true, example: '2024-01-31' })
  salesByPaymentMethod(@Query('from') from: string, @Query('to') to: string) {
    return this.reportsService.salesByPaymentMethod(new Date(from), new Date(to));
  }

  @Get('sales/by-order-type')
  @ApiOperation({ summary: 'Ventas agrupadas por tipo de pedido' })
  @ApiQuery({ name: 'from', required: true, example: '2024-01-01' })
  @ApiQuery({ name: 'to', required: true, example: '2024-01-31' })
  salesByOrderType(@Query('from') from: string, @Query('to') to: string) {
    return this.reportsService.salesByOrderType(new Date(from), new Date(to));
  }

  @Get('cash-movements')
  @ApiOperation({ summary: 'Reporte de movimientos de caja en un rango de fechas' })
  @ApiQuery({ name: 'from', required: true, example: '2024-01-01' })
  @ApiQuery({ name: 'to', required: true, example: '2024-01-31' })
  cashMovementReport(@Query('from') from: string, @Query('to') to: string) {
    return this.reportsService.cashMovementReport(new Date(from), new Date(to));
  }
}
