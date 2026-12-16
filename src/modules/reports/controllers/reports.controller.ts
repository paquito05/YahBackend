import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../access-control/auth/decorators/current-user.decorator';
import { Permission } from '../../access-control/auth/decorators/permission.decorator';
import { WorkspaceUser } from '../../access-control/auth/authorization.service';
import { ReportsService } from '../services/reports.service';

@ApiTags('Reports')
@Permission('pos.reportes', 'inventory.reportes')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Permission('dashboard.view', 'pos.reportes', 'inventory.reportes')
  @Get('dashboard')
  @ApiOperation({ summary: 'Obtener datos completos para el Dashboard del POS' })
  @ApiQuery({ name: 'date', required: false, description: 'Fecha para filtrar (por defecto es hoy)' })
  getDashboardData(@CurrentUser() user: WorkspaceUser, @Query('date') date?: string) {
    const targetDate = date ? new Date(date) : undefined;
    return this.reportsService.getDashboardData(user.companyId, targetDate);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Obtener datos analíticos avanzados para POS Reportes' })
  @ApiQuery({ name: 'period', required: false, description: 'Período: hoy, semana, mes' })
  getAnalyticsData(@CurrentUser() user: WorkspaceUser, @Query('period') period?: string) {
    return this.reportsService.getAnalyticsData(user.companyId, period || 'semana');
  }

  @Get('sales/summary')
  @ApiOperation({ summary: 'Resumen de ventas en un rango de fechas' })
  @ApiQuery({ name: 'from', required: true, example: '2024-01-01' })
  @ApiQuery({ name: 'to', required: true, example: '2024-01-31' })
  salesSummary(@CurrentUser() user: WorkspaceUser, @Query('from') from: string, @Query('to') to: string) {
    return this.reportsService.salesSummary(user.companyId, new Date(from), new Date(to));
  }

  @Get('sales/by-payment-method')
  @ApiOperation({ summary: 'Ventas agrupadas por método de pago' })
  @ApiQuery({ name: 'from', required: true, example: '2024-01-01' })
  @ApiQuery({ name: 'to', required: true, example: '2024-01-31' })
  salesByPaymentMethod(@CurrentUser() user: WorkspaceUser, @Query('from') from: string, @Query('to') to: string) {
    return this.reportsService.salesByPaymentMethod(user.companyId, new Date(from), new Date(to));
  }

  @Get('sales/by-order-type')
  @ApiOperation({ summary: 'Ventas agrupadas por tipo de pedido' })
  @ApiQuery({ name: 'from', required: true, example: '2024-01-01' })
  @ApiQuery({ name: 'to', required: true, example: '2024-01-31' })
  salesByOrderType(@CurrentUser() user: WorkspaceUser, @Query('from') from: string, @Query('to') to: string) {
    return this.reportsService.salesByOrderType(user.companyId, new Date(from), new Date(to));
  }

  @Get('cash-movements')
  @ApiOperation({ summary: 'Reporte de movimientos de caja en un rango de fechas' })
  @ApiQuery({ name: 'from', required: true, example: '2024-01-01' })
  @ApiQuery({ name: 'to', required: true, example: '2024-01-31' })
  cashMovementReport(@CurrentUser() user: WorkspaceUser, @Query('from') from: string, @Query('to') to: string) {
    return this.reportsService.cashMovementReport(user.companyId, new Date(from), new Date(to));
  }
}
