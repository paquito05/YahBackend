import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../access-control/auth/guards/jwt-auth.guard';
import { BackupAdminGuard } from '../backups/guards/backup-admin.guard';
import { BlockIpDto } from './dto/block-ip.dto';
import { FirewallService } from './firewall.service';

@ApiTags('Security - Firewall')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, BackupAdminGuard)
@Controller('firewall')
export class FirewallController {
  constructor(private readonly firewallService: FirewallService) {}

  @Get('status')
  @ApiOperation({
    summary: 'Obtener estado del Firewall WAF, IPs bloqueadas y resumen',
  })
  getStatus() {
    return this.firewallService.getStatus();
  }

  @Get('events')
  @ApiOperation({
    summary: 'Listar eventos recientes bloqueados por el Firewall',
  })
  @ApiQuery({ name: 'limit', required: false, example: 50 })
  getEvents(@Query('limit') limit?: string) {
    return this.firewallService.getEvents(limit ? Number(limit) : 50);
  }

  @Post('block-ip')
  @ApiOperation({ summary: 'Agregar una dirección IP a la lista negra del Firewall' })
  @ApiBody({ type: BlockIpDto })
  blockIp(@Body() dto: BlockIpDto) {
    return this.firewallService.blockIp(dto.ip);
  }

  @Delete('block-ip/:ip')
  @ApiOperation({ summary: 'Remover una dirección IP bloqueada del Firewall' })
  @ApiParam({ name: 'ip', example: '203.0.113.50' })
  unblockIp(@Param('ip') ip: string) {
    return this.firewallService.unblockIp(ip);
  }
}
