import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class ConfirmYapePaymentDto {
  @ApiProperty({ description: 'ID de la intención de pago Yape generada' })
  @IsString()
  @MinLength(8)
  intentId: string;

  @ApiProperty({
    example: '84920135',
    description: 'Código de operación Yape (6 a 12 dígitos)',
  })
  @IsString()
  @Matches(/^\d{6,12}$/, {
    message:
      'El código de operación Yape debe contener entre 6 y 12 dígitos numéricos',
  })
  operationCode: string;

  @ApiProperty({
    example: '987654321',
    required: false,
    description: 'Teléfono origen del pagador (opcional)',
  })
  @IsOptional()
  @IsString()
  payerPhone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  documentType?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  documentNumber?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  clientName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  whatsappNumber?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  format?: string;
}
