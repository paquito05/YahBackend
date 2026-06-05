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
import { CashMovementService } from '../services/cash-movement.service';
import { CreateCashMovementDto } from '../dto/create-cash-movement.dto';
import { UpdateCashMovementDto } from '../dto/update-cash-movement.dto';

@ApiTags('Cashier - Movements')
@Controller('cash-movements')
export class CashMovementController {
  constructor(private readonly cashMovementService: CashMovementService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar un movimiento de caja' })
  @ApiBody({ type: CreateCashMovementDto })
  create(@Body() dto: CreateCashMovementDto) {
    return this.cashMovementService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los movimientos de caja' })
  findAll() {
    return this.cashMovementService.findAll();
  }

  @Get('cash/:cashId')
  @ApiOperation({ summary: 'Obtener movimientos de una caja específica' })
  @ApiParam({ name: 'cashId', type: Number })
  findByCash(@Param('cashId', ParseIntPipe) cashId: number) {
    return this.cashMovementService.findByCash(cashId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un movimiento por ID' })
  @ApiParam({ name: 'id', type: Number })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.cashMovementService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un movimiento de caja' })
  @ApiBody({ type: UpdateCashMovementDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCashMovementDto,
  ) {
    return this.cashMovementService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un movimiento de caja' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.cashMovementService.remove(id);
  }
}
