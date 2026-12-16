import { Permission } from 'src/modules/access-control/auth/decorators/permission.decorator';
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CurrentUser } from '../../access-control/auth/decorators/current-user.decorator';
import { WorkspaceUser } from '../../access-control/auth/authorization.service';
import { MenusService } from './menus.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { CreateMenuPermissionDto } from './dto/create-menu-permission.dto';
import { UpdateMenuPermissionDto } from './dto/update-menu-permission.dto';

@ApiTags('Menus')
@Controller('menus')
export class MenusController {
  constructor(private readonly service: MenusService) {}

  @Permission('system.admin')
  @Post()
  @ApiOperation({ summary: 'Crear menú' })
  create(@Body() dto: CreateMenuDto) {
    return this.service.create(dto);
  }

  @Permission('system.admin')
  @Get()
  @ApiOperation({ summary: 'Listar todos los menús (con filtro de compañía opcional)' })
  findAll(@Query('companyId') companyId?: string) {
    return this.service.findAll(companyId ? parseInt(companyId) : undefined);
  }

  @Get('company/:companyId')
  @ApiOperation({ summary: 'Menús por empresa (jerárquicos y filtrados)' })
  findByCompany(@Param('companyId', ParseIntPipe) companyId: number, @CurrentUser() user: WorkspaceUser) {
    return this.service.findByCompany(companyId, user);
  }

  @Get('company/:companyId/modules')
  @ApiOperation({ summary: 'Obtener módulos (menús principales) de una empresa' })
  findCompanyModules(@Param('companyId', ParseIntPipe) companyId: number, @CurrentUser() user: WorkspaceUser) {
    return this.service.findCompanyModules(companyId, user);
  }

  @Permission('system.admin')
  @Patch('company/:companyId/modules')
  @ApiOperation({ summary: 'Actualizar módulos activos de una empresa' })
  updateCompanyModules(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Body() modules: { id: number; isActive: boolean }[]
  ) {
    return this.service.updateCompanyModules(companyId, modules);
  }

  @Permission('system.admin')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Permission('system.admin')
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuDto) {
    return this.service.update(id, dto);
  }

  @Permission('system.admin')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

  // ---- Menu Permissions ----

  @Permission('system.admin')
  @Post('menu-permission')
  @ApiOperation({ summary: 'Asignar permiso a menú' })
  createMenuPermission(@Body() dto: CreateMenuPermissionDto) {
    return this.service.createMenuPermission(dto);
  }

  @Permission('system.admin')
  @Get('menu-permission')
  @ApiOperation({ summary: 'Listar todos los menu-permissions' })
  findAllMenuPermissions() {
    return this.service.findAllMenuPermissions();
  }

  @Permission('system.admin')
  @Get('menu-permission/:menuId')
  @ApiOperation({ summary: 'Permisos de un menú' })
  findByMenu(@Param('menuId', ParseIntPipe) menuId: number) {
    return this.service.findByMenuPermission(menuId);
  }

  @Permission('system.admin')
  @Get('menu-permission/:id')
  findOneMenuPermission(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOneMenuPermission(id);
  }

  @Permission('system.admin')
  @Patch('menu-permission/:id')
  updateMenuPermission(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMenuPermissionDto,
  ) {
    return this.service.updateMenuPermission(id, dto);
  }

  @Permission('system.admin')
  @Delete('menu-permission/:id')
  removeMenuPermission(@Param('id', ParseIntPipe) id: number) {
    return this.service.removeMenuPermission(id);
  }
}
