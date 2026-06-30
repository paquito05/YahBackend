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

  @Get('current')
  @ApiOperation({ summary: 'Obtener el estado de la caja actual (abierta)' })
  getCurrentSessionStats() {
    return this.cashService.getCurrentSessionStats();
  }

  @Post('current/movement')
  @ApiOperation({ summary: 'Registrar ingreso o egreso en la caja abierta' })
  registerMovement(
    @Body('type') type: 'INGRESO' | 'EGRESO',
    @Body('monto') monto: number,
    @Body('descripcion') descripcion: string,
  ) {
    return this.cashService.registerMovement(type, monto, descripcion);
  }

  @Post('open')
  @ApiOperation({ summary: 'Abrir una nueva caja' })
  @ApiBody({ type: CreateCashDto })
  create(@Body() dto: CreateCashDto) {
    return this.cashService.create(dto);
  }

  @Patch('close')
  @ApiOperation({ summary: 'Cerrar la caja actual registrando el monto de cierre' })
  async closeCurrentCash(@Body('montoCierre') montoCierre: number) {
    const session = await this.cashService.getCurrentSession();
    if (!session) {
      throw new Error('No hay caja abierta para cerrar.');
    }
    return this.cashService.closeCash(session.id, montoCierre);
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

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una caja' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.cashService.remove(id);
  }
}
