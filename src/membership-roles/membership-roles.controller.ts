import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MembershipRolesService } from './membership-roles.service';
import { CreateMembershipRoleDto } from './dto/create-membership-role.dto';
import { UpdateMembershipRoleDto } from './dto/update-membership-role.dto';

@ApiTags('Membership Roles')
@Controller('membership-roles')
export class MembershipRolesController {
  constructor(private readonly service: MembershipRolesService) {}

  @Post()
  @ApiOperation({ summary: 'Asignar rol a un membership' })
  create(@Body() dto: CreateMembershipRoleDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los membership-roles' })
  findAll() {
    return this.service.findAll();
  }

  @Get('membership/:membershipId')
  @ApiOperation({ summary: 'Roles por membership' })
  findByMembership(@Param('membershipId', ParseIntPipe) membershipId: number) {
    return this.service.findByMembership(membershipId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMembershipRoleDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
