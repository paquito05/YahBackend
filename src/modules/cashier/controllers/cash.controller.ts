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
import { CashService } from '../services/cash.service';
import { CreateCashDto } from '../dto/create-cash.dto';
import { UpdateCashDto } from '../dto/update-cash.dto';

@ApiTags('Cashier - Cash')
@Controller('cash')
export class CashController {
  constructor(private readonly cashService: CashService) {}

  @Post()
  @ApiOperation({ summary: 'Abrir una nueva caja' })
  @ApiBody({ type: CreateCashDto })
  create(@Body() dto: CreateCashDto) {
    return this.cashService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las cajas' })
  findAll() {
    return this.cashService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una caja por ID' })
  @ApiParam({ name: 'id', type: Number })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.cashService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar una caja' })
  @ApiBody({ type: UpdateCashDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCashDto,
  ) {
    return this.cashService.update(id, dto);
  }

  @Patch(':id/close')
  @ApiOperation({ summary: 'Cerrar una caja registrando el monto de cierre' })
  closeCash(
    @Param('id', ParseIntPipe) id: number,
    @Body('montoCierre') montoCierre: number,
  ) {
    return this.cashService.closeCash(id, montoCierre);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una caja' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.cashService.remove(id);
  }
}
