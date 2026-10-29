import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { UpdateRolePermissionDto } from './dto/update-role-permission.dto';
import { UpdateMembershipRoleDto } from './dto/update-membership-role.dto';
import { CreateMembershipRoleDto } from './dto/create-membership-role.dto';

@ApiTags('Roles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear rol' })
  create(@Body() dto: CreateRoleDto) {
    return this.rolesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar roles por empresa' })
  findAll(@Query('companyId', ParseIntPipe) companyId: number) {
    return this.rolesService.findAll(companyId);
  }

  @Get('global')
  @ApiOperation({ summary: 'Listar todos los roles (super admin)' })
  findAllGlobal() {
    return this.rolesService.findAllGlobal();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener rol por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar rol' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto) {
    return this.rolesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar rol' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.remove(id);
  }

  //-------ROLE PERMISSIONS-------

  @Post('role-permission')
  @ApiOperation({ summary: 'Asignar permiso a un rol' })
  createRolePermission(@Body() dto: CreateRolePermissionDto) {
    return this.rolesService.createRolePermission(dto);
  }

  @Get('role-permission')
  @ApiOperation({ summary: 'Listar todos los role-permissions' })
  findAllRolePermission() {
    return this.rolesService.findAllRolePermission();
  }

  @Get('role-permission/:roleId')
  @ApiOperation({ summary: 'Permisos por rol' })
  findByRolePermission(@Param('roleId', ParseIntPipe) roleId: number) {
    return this.rolesService.findByRolePermission(roleId);
  }

  @Get('role-permission/detail/:id')
  findOneRolePermission(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.findOneRolePermission(id);
  }

  @Patch('role-permission/:id')
  updateRolePermission(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRolePermissionDto,
  ) {
    return this.rolesService.updateRolePermission(id, dto);
  }

  @Delete('role-permission/:id')
  removeRolePermission(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.removeRolePermission(id);
  }

  //-------MEMBERSHIP ROLES-------

  @Post('membership-role')
  @ApiOperation({ summary: 'Asignar rol a un membership' })
  createMembershipRole(@Body() dto: CreateMembershipRoleDto) {
    return this.rolesService.createMembershipRole(dto);
  }

  @Get('membership-role')
  @ApiOperation({ summary: 'Listar todos los membership-roles' })
  findAllMembershipRole() {
    return this.rolesService.findAllMembershipRole();
  }

  @Get('membership-role/:membershipId')
  @ApiOperation({ summary: 'Roles por membership' })
  findByMembershipRole(
    @Param('membershipId', ParseIntPipe) membershipId: number,
  ) {
    return this.rolesService.findByMembershipRole(membershipId);
  }

  @Get('membership-role/detail/:id')
  findOneMembershipRole(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.findOneMembershipRole(id);
  }

  @Patch('membership-role/:id')
  updateMembershipRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMembershipRoleDto,
  ) {
    return this.rolesService.updateMembershipRole(id, dto);
  }

  @Delete('membership-role/:id')
  removeMembershipRole(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.removeMembershipRole(id);
  }
}
