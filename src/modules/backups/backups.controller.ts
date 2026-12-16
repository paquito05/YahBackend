import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../access-control/auth/guards/jwt-auth.guard';
import { BackupsService } from './backups.service';
import { BackupAdminGuard } from './guards/backup-admin.guard';

@ApiTags('Backups')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, BackupAdminGuard)
@Controller('backups')
export class BackupsController {
  constructor(private readonly backupsService: BackupsService) {}

  @Get('status')
  @ApiOperation({
    summary: 'Obtener estado del planificador y métricas de respaldos (R2 / KRI-02)',
  })
  getStatus() {
    return this.backupsService.getStatus();
  }

  @Get('logs')
  @ApiOperation({
    summary: 'Listar bitácora de ejecuciones de copias de seguridad',
  })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  getLogs(@Query('limit') limit?: string) {
    return this.backupsService.getLogs(limit ? Number(limit) : 20);
  }

  @Post('run')
  @ApiOperation({
    summary: 'Ejecutar copia de seguridad manual inmediata',
  })
  runManualBackup() {
    return this.backupsService.runBackup('MANUAL');
  }
}
