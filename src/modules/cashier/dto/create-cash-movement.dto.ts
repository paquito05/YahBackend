import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateCashMovementDto {
  @ApiProperty({ example: 1, description: 'ID de la caja' })
  @IsNumber()
  cashId: number;

  @ApiProperty({
    example: 'INGRESO',
    enum: ['INGRESO', 'EGRESO'],
    description: 'Tipo de movimiento',
  })
  @IsEnum(['INGRESO', 'EGRESO'])
  type: string;

  @ApiProperty({ example: 150.0, description: 'Monto del movimiento' })
  @IsNumber()
  monto: number;

  @ApiProperty({
    example: 'Pago de proveedor',
    description: 'Descripción del movimiento',
    required: false,
  })
  @IsOptional()
  @IsString()
  descripcion: string;
}
