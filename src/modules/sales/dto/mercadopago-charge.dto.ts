import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class MercadoPagoChargeDto {
  @ApiProperty({ example: 1, description: 'ID del pedido a cobrar' })
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  orderId: number;

  @ApiProperty({
    example: 'YAPE',
    enum: ['YAPE', 'TARJETA'],
    description: 'Método de pago en pasarela',
  })
  @IsIn(['YAPE', 'TARJETA'])
  method: 'YAPE' | 'TARJETA';

  @ApiProperty({
    example: 'ff8080814c11e237014c1ff593b57b4d',
    description: 'Token de un solo uso generado por MercadoPago.js',
  })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({
    example: 'yape',
    required: false,
    description: 'ID del medio de pago (yape, visa, master, etc.)',
  })
  @IsOptional()
  @IsString()
  paymentMethodId?: string;

  @ApiProperty({ example: 1, required: false, description: 'Número de cuotas' })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @IsInt()
  @Min(1)
  @Max(36)
  installments?: number;

  @ApiProperty({ required: false, description: 'ID del emisor de la tarjeta' })
  @IsOptional()
  @IsString()
  issuerId?: string;

  @ApiProperty({
    example: 'cliente@correo.com',
    required: false,
    description: 'Email del pagador',
  })
  @IsOptional()
  @IsEmail()
  payerEmail?: string;

  @ApiProperty({ example: 'DNI', required: false })
  @IsOptional()
  @IsString()
  identificationType?: string;

  @ApiProperty({ example: '12345678', required: false })
  @IsOptional()
  @IsString()
  identificationNumber?: string;

  @ApiProperty({
    required: false,
    description: 'Clave de idempotencia UUID v4 para evitar cobros duplicados',
  })
  @IsOptional()
  @IsString()
  idempotencyKey?: string;

  @ApiProperty({ example: 'BOLETA', required: false })
  @IsOptional()
  @IsString()
  documentType?: string;

  @ApiProperty({ example: '12345678', required: false })
  @IsOptional()
  @IsString()
  documentNumber?: string;

  @ApiProperty({ example: 'Juan Perez', required: false })
  @IsOptional()
  @IsString()
  clientName?: string;

  @ApiProperty({ example: '+51999888777', required: false })
  @IsOptional()
  @IsString()
  whatsappNumber?: string;

  @ApiProperty({ example: 'ticket', required: false })
  @IsOptional()
  @IsString()
  format?: string;
}
