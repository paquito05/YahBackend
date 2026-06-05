import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateOrderDto {
  @ApiProperty({ example: 1, description: 'ID de la mesa', required: false })
  @IsNumber()
  @IsOptional()
  tableId?: number;

  @ApiProperty({ example: 1, description: 'ID del usuario (mesero/cajero)' })
  @IsNumber()
  @IsOptional()
  userId?: number;

  @ApiProperty({ example: 1, description: 'ID del cliente', required: false })
  @IsOptional()
  @IsNumber()
  clientId?: number;

  @ApiProperty({
    example: 'PENDIENTE',
    enum: ['PENDIENTE', 'PREPARANDO', 'LISTO', 'PAGADO', 'CANCELADO'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['PENDIENTE', 'PREPARANDO', 'LISTO', 'PAGADO', 'CANCELADO'])
  state: string;

  @ApiProperty({
    example: 'MESA',
    enum: ['MESA', 'DOMICILIO', 'RECOGER', 'BARRA'],
    description: 'Tipo de pedido',
  })
  @IsEnum(['MESA', 'DOMICILIO', 'RECOGER', 'BARRA'])
  type: string;
}
