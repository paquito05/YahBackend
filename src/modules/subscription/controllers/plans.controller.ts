import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/access-control/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/modules/access-control/auth/decorators/current-user.decorator';
import { SubscriptionService } from '../subscription.service';

@ApiTags('Plans')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('plans')
export class PlansController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get()
  @ApiOperation({ summary: 'Listar planes disponibles' })
  list() {
    return this.subscriptionService.listPlans();
  }

  @Get('my')
  @ApiOperation({ summary: 'Obtener mi suscripción (plan actual de mi empresa)' })
  getMy(@CurrentUser() user: any) {
    return this.subscriptionService.getMySubscription(user.companyId);
  }
}