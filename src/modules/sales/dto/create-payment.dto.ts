import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: 1, description: 'ID del pedido' })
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
}
