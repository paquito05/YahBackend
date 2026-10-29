import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/access-control/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/modules/access-control/auth/decorators/current-user.decorator';
import { SubscriptionService } from '../subscription.service';
import { CreateCompanyPaymentDto } from '../dto/create-company-payment.dto';
import { UpdateCompanyPlanDto } from '../dto/update-company-plan.dto';

@ApiTags('Subscription')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('subscription')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get('my/payments')
  @ApiOperation({ summary: 'Historial de pagos de mi empresa' })
  getMyPayments(@CurrentUser() user: any) {
    return this.subscriptionService.getMyPayments(user.companyId);
  }

  @Get('companies')
  @ApiOperation({ summary: 'Suscripciones de todas las empresas (super admin)' })
  getCompanies() {
    return this.subscriptionService.getCompaniesSubscriptions();
  }

  @Get('payments')
  @ApiOperation({ summary: 'Pagos de todas las empresas (super admin)' })
  getAllPayments(
    @Query('companyId') companyId?: string,
    @Query('status') status?: string,
    @Query('period') period?: string,
  ) {
    return this.subscriptionService.getAllPayments({
      companyId: companyId ? Number(companyId) : undefined,
      status: status || undefined,
      period: period || undefined,
    });
  }

  @Post('payments')
  @ApiOperation({ summary: 'Registrar pago de empresa (super admin)' })
  @ApiBody({ type: CreateCompanyPaymentDto })
  registerPayment(
    @Body() dto: CreateCompanyPaymentDto,
    @CurrentUser() user: any,
  ) {
    return this.subscriptionService.registerPayment(dto, user.sub);
  }

  @Patch('companies/:id/plan')
  @ApiOperation({ summary: 'Asignar / cambiar plan de una empresa' })
  @ApiBody({ type: UpdateCompanyPlanDto })
  updateCompanyPlan(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCompanyPlanDto,
  ) {
    return this.subscriptionService.updateCompanyPlan(id, dto);
  }
}