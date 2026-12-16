import { Module } from '@nestjs/common';
import { BackupAdminGuard } from '../backups/guards/backup-admin.guard';
import { FirewallController } from './firewall.controller';
import { FirewallMiddleware } from './firewall.middleware';
import { FirewallService } from './firewall.service';

@Module({
  controllers: [FirewallController],
  providers: [FirewallService, FirewallMiddleware, BackupAdminGuard],
  exports: [FirewallService, FirewallMiddleware],
})
export class FirewallModule {}
