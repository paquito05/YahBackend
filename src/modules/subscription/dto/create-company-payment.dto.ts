import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Min,
} from 'class-validator';

export class CreateCompanyPaymentDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  companyId: number;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsNumber()
  planId?: number;

  @ApiProperty({ example: '2026-09', description: 'Periodo (MM-YYYY)' })
  @IsString()
  @Length(7, 7)
  period: string;

  @ApiProperty({ example: 89 })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({ example: 'transferencia', default: 'transferencia' })
  @IsOptional()
  @IsIn(['transferencia', 'tarjeta', 'efectivo', 'otro'])
  method?: string;

  @ApiPropertyOptional({ example: 'OP-123456789' })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiPropertyOptional({ example: 'COMPLETED', default: 'COMPLETED' })
  @IsOptional()
  @IsIn(['COMPLETED', 'PENDING', 'FAILED'])
  status?: string;

  @ApiPropertyOptional({ example: '2026-09-15T10:00:00.000Z' })
  @IsOptional()
  @IsString()
  paidAt?: string;
}