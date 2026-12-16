import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  Res,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiBody, ApiOperation, ApiParam, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/access-control/auth/guards/jwt-auth.guard';
import { PaymentService } from '../services/payment.service';
import { YapeGatewayService } from '../services/yape-gateway.service';
import { MercadoPagoGatewayService } from '../services/mercadopago-gateway.service';
import { CreatePaymentDto } from '../dto/create-payment.dto';
import { UpdatePaymentDto } from '../dto/update-payment.dto';
import { CreateYapeIntentDto } from '../dto/create-yape-intent.dto';
import { ConfirmYapePaymentDto } from '../dto/confirm-yape-payment.dto';
import { MercadoPagoChargeDto } from '../dto/mercadopago-charge.dto';

@ApiTags('Sales - Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly yapeGatewayService: YapeGatewayService,
    private readonly mercadoPagoGatewayService: MercadoPagoGatewayService,
  ) {}

  @Get('mercadopago/config')
  @ApiOperation({
    summary: 'Obtener clave pública y estado de configuración de Mercado Pago',
  })
  getMercadoPagoConfig() {
    return this.mercadoPagoGatewayService.getPublicConfig();
  }

  @Post('mercadopago/charge')
  @ApiOperation({
    summary: 'Procesar cobro real con Mercado Pago (Yape OTP o Tarjeta tokenizada)',
  })
  @ApiBody({ type: MercadoPagoChargeDto })
  chargeWithMercadoPago(
    @Body() dto: MercadoPagoChargeDto,
    @Req() req: Request & { user?: { email?: string; companyId?: number } },
  ) {
    return this.mercadoPagoGatewayService.processCharge(
      dto,
      req.user?.email,
      req.user?.companyId,
    );
  }

  @Post('yape/intent')
  @ApiOperation({
    summary: 'Iniciar intención de pago con pasarela Yape y generar QR dinámico',
  })
  @ApiBody({ type: CreateYapeIntentDto })
  createYapeIntent(@Body() dto: CreateYapeIntentDto) {
    return this.yapeGatewayService.createIntent(dto);
  }

  @Post('yape/confirm')
  @ApiOperation({
    summary: 'Confirmar pago Yape mediante código de operación y cerrar venta',
  })
  @ApiBody({ type: ConfirmYapePaymentDto })
  confirmYapePayment(@Body() dto: ConfirmYapePaymentDto) {
    return this.yapeGatewayService.confirmPayment(dto);
  }

  @Get('yape/intent/:intentId')
  @ApiOperation({
    summary: 'Consultar estado de una intención de pago Yape',
  })
  @ApiParam({ name: 'intentId', type: String })
  getYapeIntentStatus(@Param('intentId') intentId: string) {
    return this.yapeGatewayService.getIntentStatus(intentId);
  }

  @Post()
  @ApiOperation({ summary: 'Registrar un pago para un pedido' })
  @ApiBody({ type: CreatePaymentDto })
  create(@Body() dto: CreatePaymentDto) {
    return this.paymentService.create(dto);
  }

  @Post('document')
  @ApiOperation({ summary: 'Generar comprobante para un pedido ya pagado' })
  @ApiBody({ type: CreatePaymentDto })
  createDocumentOnly(@Body() dto: CreatePaymentDto) {
    return this.paymentService.createDocumentOnly(dto);
  }

  @Get('document/:id/pdf')
  @ApiOperation({ summary: 'Obtener PDF del comprobante' })
  async getPdf(
    @Param('id', ParseIntPipe) id: number,
    @Query('format') format: 'a4' | 'ticket',
    @Res() res: Response,
  ) {
    const buffer = await this.paymentService.generatePdf(id, format);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename=comprobante-${id}.pdf`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los pagos' })
  findAll() {
    return this.paymentService.findAll();
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: 'Obtener pagos de un pedido específico' })
  @ApiParam({ name: 'orderId', type: Number })
  findByOrder(@Param('orderId', ParseIntPipe) orderId: number) {
    return this.paymentService.findByOrder(orderId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un pago por ID' })
  @ApiParam({ name: 'id', type: Number })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.paymentService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un pago' })
  @ApiBody({ type: UpdatePaymentDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePaymentDto) {
    return this.paymentService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un pago' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.paymentService.remove(id);
  }
}
