import { Body, Controller, Headers, HttpCode, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MercadoPagoGatewayService } from '../services/mercadopago-gateway.service';

@ApiTags('Sales - Payment Webhooks')
@Controller('payments/webhooks')
export class PaymentWebhookController {
  constructor(
    private readonly mercadoPagoGatewayService: MercadoPagoGatewayService,
  ) {}

  @Post('mercadopago')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Recibir notificaciones Webhook de Mercado Pago (HMAC-SHA256)',
  })
  handleMercadoPagoWebhook(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Query() query: Record<string, any>,
    @Body() body: Record<string, any>,
  ) {
    return this.mercadoPagoGatewayService.handleWebhook(headers, query, body);
  }
}
