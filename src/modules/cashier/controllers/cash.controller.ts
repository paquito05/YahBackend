import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiTags, ApiQuery } from '@nestjs/swagger';
import { CashService } from '../services/cash.service';
import { CreateCashDto } from '../dto/create-cash.dto';
import { UpdateCashDto } from '../dto/update-cash.dto';

@ApiTags('Cashier - Cash')
@Controller('cash')
export class CashController {
  constructor(private readonly cashService: CashService) {}

  @Get('current')
  @ApiOperation({ summary: 'Obtener el estado de la caja actual (abierta)' })
  @ApiQuery({ name: 'companyId', required: true, description: 'ID de la empresa' })
  getCurrentSessionStats(@Query('companyId', ParseIntPipe) companyId: number) {
    return this.cashService.getCurrentSessionStats(companyId);
  }

  @Post('current/movement')
  @ApiOperation({ summary: 'Registrar ingreso o egreso en la caja abierta' })
  registerMovement(
    @Body('companyId', ParseIntPipe) companyId: number,
    @Body('type') type: 'INGRESO' | 'EGRESO',
    @Body('monto') monto: number,
    @Body('descripcion') descripcion: string,
  ) {
    return this.cashService.registerMovement(companyId, type, monto, descripcion);
  }

  @Post('open')
  @ApiOperation({ summary: 'Abrir una nueva caja' })
  @ApiBody({ type: CreateCashDto })
  create(@Body() dto: CreateCashDto) {
    return this.cashService.create(dto);
  }

  @Patch('close')
  @ApiOperation({ summary: 'Cerrar la caja actual registrando el monto de cierre' })
  async closeCurrentCash(
    @Body('companyId', ParseIntPipe) companyId: number,
    @Body('montoCierre') montoCierre: number
  ) {
    const session = await this.cashService.getCurrentSession(companyId);
    if (!session) {
      throw new Error('No hay caja abierta para cerrar en esta empresa.');
    }
    return this.cashService.closeCash(session.id, montoCierre);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las cajas' })
  @ApiQuery({ name: 'companyId', required: false, description: 'ID de la empresa' })
  findAll(@Query('companyId') companyId?: string) {
    return this.cashService.findAll(companyId ? Number(companyId) : undefined);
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
