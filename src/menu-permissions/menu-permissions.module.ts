import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuPermission } from './entities/menu-permission.entity';
import { MenuPermissionsService } from './menu-permissions.service';
import { MenuPermissionsController } from './menu-permissions.controller';

@Module({
  imports: [TypeOrmModule.forFeature([MenuPermission])],
  controllers: [MenuPermissionsController],
  providers: [MenuPermissionsService],
  exports: [MenuPermissionsService],
})
export class MenuPermissionsModule {}
