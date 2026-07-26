import { Controller, Get, Post, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/access-control/auth/guards/jwt-auth.guard';
import { WhatsappService } from '../services/whatsapp.service';

@ApiTags('WhatsApp')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Get('status')
  @ApiOperation({ summary: 'Obtener estado y código QR de WhatsApp de una empresa' })
  @ApiQuery({ name: 'companyId', type: Number, required: true })
  getStatus(@Query('companyId', ParseIntPipe) companyId: number) {
    return this.whatsappService.getStatus(companyId);
  }

  @Post('init')
  @ApiOperation({ summary: 'Inicializar conexión / Generar código QR' })
  @ApiQuery({ name: 'companyId', type: Number, required: true })
  async init(@Query('companyId', ParseIntPipe) companyId: number) {
    await this.whatsappService.initSocket(companyId);
    return { success: true, message: 'Inicialización de WhatsApp iniciada' };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Cerrar sesión de WhatsApp y eliminar credenciales' })
  @ApiQuery({ name: 'companyId', type: Number, required: true })
  async logout(@Query('companyId', ParseIntPipe) companyId: number) {
    await this.whatsappService.logout(companyId);
    return { success: true, message: 'Sesión de WhatsApp cerrada exitosamente' };
  }
}
