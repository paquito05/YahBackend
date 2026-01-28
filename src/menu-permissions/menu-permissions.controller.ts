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
import { MenuPermissionsService } from './menu-permissions.service';
import { CreateMenuPermissionDto } from './dto/create-menu-permission.dto';
import { UpdateMenuPermissionDto } from './dto/update-menu-permission.dto';

@ApiTags('Menu Permissions')
@Controller('menu-permissions')
export class MenuPermissionsController {
  constructor(private readonly service: MenuPermissionsService) {}

  @Post()
  @ApiOperation({ summary: 'Asignar permiso a menú' })
  create(@Body() dto: CreateMenuPermissionDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los menu-permissions' })
  findAll() {
    return this.service.findAll();
  }

  @Get('menu/:menuId')
  @ApiOperation({ summary: 'Permisos de un menú' })
  findByMenu(@Param('menuId', ParseIntPipe) menuId: number) {
    return this.service.findByMenu(menuId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMenuPermissionDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
