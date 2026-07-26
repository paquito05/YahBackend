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
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { OrderService } from '../services/order.service';
import { CreateOrderDto } from '../dto/create-order.dto';
import { UpdateOrderDto } from '../dto/update-order.dto';
import { CreateFrontOrderDto } from '../dto/create-order-front';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/access-control/auth/guards/jwt-auth.guard';

@ApiTags('Sales - Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo pedido' })
  @ApiBody({ type: CreateFrontOrderDto })
  create(@Body() dto: CreateFrontOrderDto) {
    return this.orderService.create(dto);
  }

  @Get('cocina')
  @ApiOperation({
    summary: 'Obtener todos los pedidos (con filtro por estado)',
  })
  @ApiQuery({
    name: 'state',
    required: false,
    description: 'Filtrar por estado del pedido',
  })
  findOrderCocina(
    @Query('state') state?: string,
    @Query('companyId') companyId?: string,
  ) {
    if (state && companyId)
      return this.orderService.findOrderCocina(state, Number(companyId));
    if (state) return this.orderService.findOrderCocina(state);
    return this.orderService.findAll();
  }

  @Get('counts')
  @ApiOperation({ summary: 'Obtener el conteo de pedidos por estado' })
  getCountWithState(@Query('companyId') companyId?: string) {
    return this.orderService.getCountWithState(
      companyId ? Number(companyId) : undefined,
    );
  }

  @Get('history')
  @ApiOperation({ summary: 'Obtener historial de pedidos filtrado por fecha' })
  @ApiQuery({ name: 'companyId', required: false })
  @ApiQuery({ name: 'startDate', required: false, description: 'Formato YYYY-MM-DD' })
  @ApiQuery({ name: 'endDate', required: false, description: 'Formato YYYY-MM-DD' })
  findHistory(
    @Query('companyId') companyId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.orderService.findHistory(
      companyId ? Number(companyId) : undefined,
      startDate,
      endDate
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un pedido por ID' })
  @ApiParam({ name: 'id', type: Number })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un pedido' })
  @ApiBody({ type: CreateFrontOrderDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateFrontOrderDto,
  ) {
    return this.orderService.update(id, dto);
  }

  @Patch(':id/state')
  @ApiOperation({ summary: 'Cambiar el estado de un pedido' })
  updateState(
    @Param('id', ParseIntPipe) id: number,
    @Body('state') state: string,
  ) {
    return this.orderService.updateState(id, state);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un pedido' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.remove(id);
  }
}
