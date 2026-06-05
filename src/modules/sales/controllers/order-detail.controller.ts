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
import { OrderDetailService } from '../services/order-detail.service';
import { CreateOrderDetailDto } from '../dto/create-order-detail.dto';
import { UpdateOrderDetailDto } from '../dto/update-order-detail.dto';

@ApiTags('Sales - Order Details')
@Controller('order-details')
export class OrderDetailController {
  constructor(private readonly orderDetailService: OrderDetailService) {}

  @Post()
  @ApiOperation({ summary: 'Agregar un ítem al pedido' })
  @ApiBody({ type: CreateOrderDetailDto })
  create(@Body() dto: CreateOrderDetailDto) {
    return this.orderDetailService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los detalles de pedidos' })
  findAll() {
    return this.orderDetailService.findAll();
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: 'Obtener los detalles de un pedido específico' })
  @ApiParam({ name: 'orderId', type: Number })
  findByOrder(@Param('orderId', ParseIntPipe) orderId: number) {
    return this.orderDetailService.findByOrder(orderId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un detalle por ID' })
  @ApiParam({ name: 'id', type: Number })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderDetailService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un detalle de pedido' })
  @ApiBody({ type: UpdateOrderDetailDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderDetailDto,
  ) {
    return this.orderDetailService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un detalle de pedido' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.orderDetailService.remove(id);
  }
}
