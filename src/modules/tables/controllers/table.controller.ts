import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CreateTableDto } from '../dto/create-table.dto';
import { updateTable } from '../dto/update-table.dto';
import { TablesService } from '../services/table.service';
import { CurrentUser } from '../../access-control/auth/decorators/current-user.decorator';
import { Permission } from '../../access-control/auth/decorators/permission.decorator';
import type { WorkspaceUser } from '../../access-control/auth/authorization.service';

@ApiTags('Tables')
@Controller('tables')
export class TablesController {
  constructor(private readonly tableServices: TablesService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las mesas' })
  getAllTables(@CurrentUser() actor: WorkspaceUser) {
    return actor.isSuperAdmin
      ? this.tableServices.findAll()
      : this.tableServices.findAllByCompany(actor.companyId);
  }

  @Get('company/:companyId')
  @ApiOperation({ summary: 'Obtener todas las mesas de una empresa' })
  getAllTablesByCompany(@Param('companyId', ParseIntPipe) companyId: number, @CurrentUser() actor: WorkspaceUser) {
    this.assertCompany(companyId, actor);
    return this.tableServices.findAllByCompany(companyId);
  }

  @Permission('inventory.mesas', 'inventory.manage')
  @Post()
  @ApiBody({ type: CreateTableDto })
  @ApiOperation({ summary: 'Crear un mesa' })
  create(@Body() dto: CreateTableDto, @CurrentUser() actor: WorkspaceUser) {
    this.assertCompany(dto.companyId, actor);
    return this.tableServices.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un mesa por id' })
  findByOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: WorkspaceUser) {
    return this.tableServices.findByOne(id, actor.isSuperAdmin ? undefined : actor.companyId);
  }

  @Permission('pos.mesas', 'inventory.mesas', 'inventory.manage')
  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un mesa' })
  @ApiBody({ type: updateTable })
  update(@Body() dto: updateTable, @Param('id', ParseIntPipe) id: number, @CurrentUser() actor: WorkspaceUser) {
    const { companyId, ...changes } = dto;
    if (companyId !== undefined) this.assertCompany(companyId, actor);
    const canManageTables = actor.isSuperAdmin ||
      actor.permissions.some((permission) => permission === 'inventory.mesas' || permission === 'inventory.manage');
    if (!canManageTables && Object.keys(changes).some((key) => key !== 'state')) {
      throw new ForbiddenException('Se requiere permiso para administrar mesas');
    }
    return this.tableServices.update(id, changes, actor.isSuperAdmin ? undefined : actor.companyId);
  }

  @Permission('inventory.mesas', 'inventory.manage')
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un mesa' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: WorkspaceUser) {
    return this.tableServices.remove(id, actor.isSuperAdmin ? undefined : actor.companyId);
  }

  private assertCompany(companyId: number, actor: WorkspaceUser) {
    if (!actor.isSuperAdmin && actor.companyId !== companyId) {
      throw new ForbiddenException('El recurso pertenece a otra empresa');
    }
  }
}
