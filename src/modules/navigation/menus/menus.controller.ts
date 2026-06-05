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
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MenusService } from './menus.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { CreateMenuPermissionDto } from './dto/create-menu-permission.dto';
import { UpdateMenuPermissionDto } from './dto/update-menu-permission.dto';

@ApiTags('Menus')
@Controller('menus')
export class MenusController {
  constructor(private readonly service: MenusService) {}

  @Post()
  @ApiOperation({ summary: 'Crear menú' })
  create(@Body() dto: CreateMenuDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los menús' })
  findAll() {
    return this.service.findAll();
  }

  @Get('company/:companyId')
  @ApiOperation({ summary: 'Menús por empresa (jerárquicos)' })
  findByCompany(@Param('companyId', ParseIntPipe) companyId: number) {
    return this.service.findByCompany(companyId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

  // ---- Menu Permissions ----

  @Post('menu-permission')
  @ApiOperation({ summary: 'Asignar permiso a menú' })
  createMenuPermission(@Body() dto: CreateMenuPermissionDto) {
    return this.service.createMenuPermission(dto);
  }

  @Get('menu-permission')
  @ApiOperation({ summary: 'Listar todos los menu-permissions' })
  findAllMenuPermissions() {
    return this.service.findAllMenuPermissions();
  }

  @Get('menu-permission/:menuId')
  @ApiOperation({ summary: 'Permisos de un menú' })
  findByMenu(@Param('menuId', ParseIntPipe) menuId: number) {
    return this.service.findByMenuPermission(menuId);
  }

  @Get('menu-permission/:id')
  findOneMenuPermission(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOneMenuPermission(id);
  }

  @Patch('menu-permission/:id')
  updateMenuPermission(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMenuPermissionDto,
  ) {
    return this.service.updateMenuPermission(id, dto);
  }

  @Delete('menu-permission/:id')
  removeMenuPermission(@Param('id', ParseIntPipe) id: number) {
    return this.service.removeMenuPermission(id);
  }
}
