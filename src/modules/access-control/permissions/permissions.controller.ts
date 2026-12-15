import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Permission } from '../auth/decorators/permission.decorator';
import { WorkspaceUser } from '../auth/authorization.service';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Permission('system.admin')
  @Post()
  @ApiOperation({ summary: 'Crear permiso (super admin)' })
  create(@Body() dto: CreatePermissionDto) {
    return this.permissionsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar permisos' })
  findAll(@CurrentUser() user: WorkspaceUser) {
    return this.permissionsService.findAll(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener permiso por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.permissionsService.findOne(id);
  }

  @Permission('system.admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar permiso (super admin)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePermissionDto,
  ) {
    return this.permissionsService.update(id, dto);
  }

  @Permission('system.admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar permiso (super admin)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.permissionsService.remove(id);
  }
}
