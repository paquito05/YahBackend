import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateInvoiceDto {
  @ApiProperty({ example: 'Juan Perez', description: 'Nombre del cliente' })
  @IsNumber()
  orderId: number;

  @ApiProperty({
    example: 'DNI',
    description: 'Tipo de documento',
    enum: ['DNI', 'RUC'],
  })
  @IsNumber()
  clientId: number;

  @ApiProperty({
    example: 'FACTURA',
    enum: ['FACTURA', 'BOLETA'],
    required: true,
  })
  @IsString()
  type: string;

  @ApiProperty({ example: 'F001', required: false })
  @IsOptional()
  @IsString()
  serie: string;

  @ApiProperty({ example: '000001', required: false })
  @IsOptional()
  @IsString()
  number: string;

  @ApiProperty({ example: '100.00', required: false })
  @IsOptional()
  @IsNumber()
  total: number;

  @ApiProperty({ example: 'PENDIENTE', required: false })
  @IsOptional()
  @IsString()
  stateSunat: string;
}
