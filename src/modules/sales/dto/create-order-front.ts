import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderDetailFrontDto {
  @ApiProperty({ example: 6, description: 'ID del producto' })
  @IsNumber()
  productId: number;

  @ApiProperty({ example: 2, description: 'Cantidad de productos' })
  @IsNumber()
  quantity: number;

  @ApiProperty({ example: 25.5, description: 'Precio unitario del producto' })
  @IsNumber()
  unitPrice: number;

  @ApiProperty({ example: 51.0, description: 'Subtotal del detalle' })
  @IsNumber()
  subtotal: number;

  @ApiProperty({
    example: 'PENDIENTE',
    enum: ['PENDIENTE', 'PREPARANDO', 'LISTO', 'ENTREGADO', 'CANCELADO'],
    default: 'PENDIENTE',
  })
  @IsEnum(['PENDIENTE', 'PREPARANDO', 'LISTO', 'ENTREGADO', 'CANCELADO'])
  state: string;
}

export class CreateFrontOrderDto {
  @ApiProperty({
    example: 1,
    description: 'ID de la mesa',
    required: false,
    nullable: true,
  })
  @IsNumber()
  @IsOptional()
  tableId?: number;

  @ApiProperty({
    example: 1,
    description: 'ID de la empresa',
    required: false,
    nullable: true,
  })
  @IsNumber()
  @IsOptional()
  companyId?: number;

  @ApiProperty({
    example: 1,
    description: 'ID del usuario',
    required: false,
    nullable: true,
  })
  @IsNumber()
  @IsOptional()
  userId?: number;

  @ApiProperty({
    example: 1,
    description: 'ID del cliente',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  clientId?: number;

  @ApiProperty({
    example: 'Juan Perez',
    description: 'Nombre del cliente',
    required: false,
  })
  @IsOptional()
  @IsString()
  clientName?: string;

  @ApiProperty({
    example: 'ABIERTO',
    enum: ['ABIERTO', 'PAGADO', 'CANCELADO'],
    default: 'ABIERTO',
  })
  @IsEnum(['ABIERTO', 'PAGADO', 'CANCELADO'])
  @IsOptional()
  state: string;

  @ApiProperty({
    example: 'DOMICILIO',
    enum: ['MESA', 'DOMICILIO', 'RECOGER', 'BARRA'],
    description: 'Tipo de pedido',
  })
  @IsEnum(['MESA', 'DOMICILIO', 'RECOGER', 'BARRA'])
  @IsOptional()
  type: string;

  @ApiProperty({ example: 102.0, description: 'Total de la orden' })
  @IsNumber()
  @IsOptional()
  total: number;

  @ApiProperty({
    type: [CreateOrderDetailFrontDto],
    description: 'Lista de detalles del pedido',
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderDetailFrontDto)
  orderDetails: CreateOrderDetailFrontDto[];
}
