import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: 1, description: 'ID del pedido' })
  @Transform(({ value }) => Number(value))
  @IsNumber()
  orderId: number;

  @ApiProperty({
    example: 'EFECTIVO',
    enum: ['EFECTIVO', 'TARJETA', 'YAPE', 'PLIN'],
    description: 'Método de pago',
  })
  @IsEnum(['EFECTIVO', 'TARJETA', 'YAPE', 'PLIN'])
  method: string;

  @ApiProperty({ example: 100.0, description: 'Monto pagado' })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: 'FACTURA', required: false, description: 'Tipo de comprobante' })
  @IsOptional()
  @IsString()
  documentType?: string;

  @ApiProperty({ example: '20123456789', required: false, description: 'Número de documento (DNI/RUC)' })
  @IsOptional()
  @IsString()
  documentNumber?: string;

  @ApiProperty({ example: 'Juan Perez', required: false, description: 'Nombre o Razón Social' })
  @IsOptional()
  @IsString()
  clientName?: string;

  @ApiProperty({ example: '+51999888777', required: false, description: 'Número de WhatsApp para enviar el comprobante' })
  @IsOptional()
  @IsString()
  whatsappNumber?: string;

  @ApiProperty({ example: 'ticket', required: false, description: 'Formato del PDF (a4 | ticket)' })
  @IsOptional()
  @IsString()
  format?: string;
}
