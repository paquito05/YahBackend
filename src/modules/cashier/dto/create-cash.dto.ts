import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsDateString } from 'class-validator';

export class CreateCashDto {
  @ApiProperty({ example: 1, description: 'ID del usuario cajero' })
  @IsNumber()
  userId: number;

  @ApiProperty({ example: 500.0, description: 'Monto de apertura de caja' })
  @IsNumber()
  montoApertura: number;

  @ApiProperty({ example: '2024-01-01T08:00:00.000Z', description: 'Fecha y hora de apertura', required: false })
  @IsOptional()
  @IsDateString()
  fechaApertura: Date;

  @ApiProperty({ example: 1, description: 'ID de la empresa' })
  @IsNumber()
  companyId: number;
}
