import {
  Body,
  Controller,
  Delete,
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

@ApiTags('Tables')
@Controller('tables')
export class TablesController {
  constructor(private readonly tableServices: TablesService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las mesas' })
  getAllTables() {
    return this.tableServices.findAll();
  }

  @Get('company/:companyId')
  @ApiOperation({ summary: 'Obtener todas las mesas de una empresa' })
  getAllTablesByCompany(@Param('companyId', ParseIntPipe) companyId: number) {
    return this.tableServices.findAllByCompany(companyId);
  }

  @Post()
  @ApiBody({ type: CreateTableDto })
  @ApiOperation({ summary: 'Crear un mesa' })
  create(@Body() dto: CreateTableDto) {
    return this.tableServices.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un mesa por id' })
  findByOne(@Param('id', ParseIntPipe) id: number) {
    return this.tableServices.findByOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un mesa' })
  @ApiBody({ type: updateTable })
  update(@Body() dto: updateTable, @Param('id', ParseIntPipe) id: number) {
    return this.tableServices.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un mesa' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tableServices.remove(id);
  }
}
