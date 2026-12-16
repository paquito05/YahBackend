import { Module } from '@nestjs/common';
import { BackupsController } from './backups.controller';
import { BackupsService } from './backups.service';
import { BackupAdminGuard } from './guards/backup-admin.guard';

@Module({
  controllers: [BackupsController],
  providers: [BackupsService, BackupAdminGuard],
  exports: [BackupsService],
})
export class BackupsModule {}
