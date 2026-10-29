import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  ParseIntPipe,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Permissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear permiso (super admin)' })
  create(@Body() dto: CreatePermissionDto, @CurrentUser() user: any) {
    this.assertSuperAdmin(user);
    return this.permissionsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar permisos' })
  findAll(@CurrentUser() user: any) {
    return this.permissionsService.findAll(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener permiso por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.permissionsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar permiso (super admin)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePermissionDto,
    @CurrentUser() user: any,
  ) {
    this.assertSuperAdmin(user);
    return this.permissionsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar permiso (super admin)' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    this.assertSuperAdmin(user);
    return this.permissionsService.remove(id);
  }

  private assertSuperAdmin(user: any) {
    const perms = user?.permissions ?? [];
    const roles = user?.roles ?? [];
    const isSuperAdmin =
      perms.includes('system.admin') ||
      perms.includes('*') ||
      perms.includes('system.permisos') ||
      roles.includes('SaaS Super Admin');

    if (!isSuperAdmin) {
      throw new ForbiddenException(
        'Solo el Super Admin puede administrar el catálogo de permisos',
      );
    }
  }
}
