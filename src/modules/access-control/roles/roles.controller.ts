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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Permission } from '../auth/decorators/permission.decorator';
import { WorkspaceUser } from '../auth/authorization.service';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { UpdateRolePermissionDto } from './dto/update-role-permission.dto';
import { UpdateMembershipRoleDto } from './dto/update-membership-role.dto';
import { CreateMembershipRoleDto } from './dto/create-membership-role.dto';

@ApiTags('Roles')
@ApiBearerAuth()
@Permission('roles.manage', 'settings.autorizacion')
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear rol' })
  create(@CurrentUser() actor: WorkspaceUser, @Body() dto: CreateRoleDto) {
    return this.rolesService.create(dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'Listar roles por empresa' })
  findAll(
    @CurrentUser() actor: WorkspaceUser,
    @Query('companyId', ParseIntPipe) companyId: number,
  ) {
    return this.rolesService.findAll(companyId, actor);
  }

  @Permission('system.admin')
  @Get('global')
  @ApiOperation({ summary: 'Listar todos los roles (super admin)' })
  findAllGlobal() {
    return this.rolesService.findAllGlobal();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener rol por ID' })
  findOne(
    @CurrentUser() actor: WorkspaceUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.rolesService.findOne(id, actor);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar rol' })
  update(
    @CurrentUser() actor: WorkspaceUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoleDto,
  ) {
    return this.rolesService.update(id, dto, actor);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar rol' })
  remove(
    @CurrentUser() actor: WorkspaceUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.rolesService.remove(id, actor);
  }

  //-------ROLE PERMISSIONS-------

  @Post('role-permission')
  @ApiOperation({ summary: 'Asignar permiso a un rol' })
  createRolePermission(
    @CurrentUser() actor: WorkspaceUser,
    @Body() dto: CreateRolePermissionDto,
  ) {
    return this.rolesService.createRolePermission(dto, actor);
  }

  @Permission('system.admin')
  @Get('role-permission')
  @ApiOperation({ summary: 'Listar todos los role-permissions' })
  findAllRolePermission() {
    return this.rolesService.findAllRolePermission();
  }

  @Get('role-permission/:roleId')
  @ApiOperation({ summary: 'Permisos por rol' })
  findByRolePermission(
    @CurrentUser() actor: WorkspaceUser,
    @Param('roleId', ParseIntPipe) roleId: number,
  ) {
    return this.rolesService.findByRolePermission(roleId, actor);
  }

  @Get('role-permission/detail/:id')
  findOneRolePermission(
    @CurrentUser() actor: WorkspaceUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.rolesService.findOneRolePermission(id, actor);
  }

  @Patch('role-permission/:id')
  updateRolePermission(
    @CurrentUser() actor: WorkspaceUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRolePermissionDto,
  ) {
    return this.rolesService.updateRolePermission(id, dto, actor);
  }

  @Delete('role-permission/:id')
  removeRolePermission(
    @CurrentUser() actor: WorkspaceUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.rolesService.removeRolePermission(id, actor);
  }

  //-------MEMBERSHIP ROLES-------

  @Post('membership-role')
  @ApiOperation({ summary: 'Asignar rol a un membership' })
  createMembershipRole(
    @CurrentUser() actor: WorkspaceUser,
    @Body() dto: CreateMembershipRoleDto,
  ) {
    return this.rolesService.createMembershipRole(dto, actor);
  }

  @Permission('system.admin')
  @Get('membership-role')
  @ApiOperation({ summary: 'Listar todos los membership-roles' })
  findAllMembershipRole() {
    return this.rolesService.findAllMembershipRole();
  }

  @Get('membership-role/:membershipId')
  @ApiOperation({ summary: 'Roles por membership' })
  findByMembershipRole(
    @CurrentUser() actor: WorkspaceUser,
    @Param('membershipId', ParseIntPipe) membershipId: number,
  ) {
    return this.rolesService.findByMembershipRole(membershipId, actor);
  }

  @Get('membership-role/detail/:id')
  findOneMembershipRole(
    @CurrentUser() actor: WorkspaceUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.rolesService.findOneMembershipRole(id, actor);
  }

  @Patch('membership-role/:id')
  updateMembershipRole(
    @CurrentUser() actor: WorkspaceUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMembershipRoleDto,
  ) {
    return this.rolesService.updateMembershipRole(id, dto, actor);
  }

  @Delete('membership-role/:id')
  removeMembershipRole(
    @CurrentUser() actor: WorkspaceUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.rolesService.removeMembershipRole(id, actor);
  }
}
