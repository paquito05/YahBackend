import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateYapeIntentDto {
  @ApiProperty({ example: 1, description: 'ID del pedido a cobrar por Yape' })
  @Transform(({ value }) => Number(value))
  @IsNumber()
  orderId: number;

  @ApiProperty({
    example: 'BOLETA',
    required: false,
    description: 'Tipo de comprobante (BOLETA | FACTURA | NONE)',
  })
  @IsOptional()
  @IsString()
  documentType?: string;

  @ApiProperty({
    example: '12345678',
    required: false,
    description: 'DNI o RUC del cliente',
  })
  @IsOptional()
  @IsString()
  documentNumber?: string;

  @ApiProperty({
    example: 'Cliente Yape',
    required: false,
    description: 'Nombre o Razón Social del cliente',
  })
  @IsOptional()
  @IsString()
  clientName?: string;

  @ApiProperty({
    example: '+51999888777',
    required: false,
    description: 'Número de WhatsApp para enviar el comprobante',
  })
  @IsOptional()
  @IsString()
  whatsappNumber?: string;

  @ApiProperty({
    example: 'ticket',
    required: false,
    description: 'Formato del PDF (a4 | ticket)',
  })
  @IsOptional()
  @IsString()
  format?: string;
}
