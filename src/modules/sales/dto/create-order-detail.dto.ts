import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';

export class CreateOrderDetailDto {
  @ApiProperty({ example: 1, description: 'ID del pedido' })
  @IsNumber()
  orderId: number;

  @ApiProperty({ example: 3, description: 'ID del producto' })
  @IsNumber()
  productId: number;

  @ApiProperty({
    example: 2,
    description: 'Cantidad de productos',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  quantity: number;

  @ApiProperty({
    example: 25.5,
    description: 'Precio unitario',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  unitPrice: number;

  @ApiProperty({
    example: 51.0,
    description: 'Subtotal del detalle',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  subtotal: number;

  @ApiProperty({
    example: 'PENDIENTE',
    enum: ['PENDIENTE', 'PREPARANDO', 'LISTO'],
    default: 'PENDIENTE',
  })
  @IsEnum(['PENDIENTE', 'PREPARANDO', 'LISTO'])
  state: string;
}
