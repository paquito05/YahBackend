import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MembershipRole } from './entities/membership-role.entity';
import { MembershipRolesService } from './membership-roles.service';
import { MembershipRolesController } from './membership-roles.controller';

@Module({
  imports: [TypeOrmModule.forFeature([MembershipRole])],
  controllers: [MembershipRolesController],
  providers: [MembershipRolesService],
  exports: [MembershipRolesService],
})
export class MembershipRolesModule {}
