import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateClientDto {
  @ApiProperty({
    example: 'Juan Perez',
    description: 'Nombre del cliente',
    required: false,
  })
  @IsOptional()
  @IsString()
  nombre: string;

  @ApiProperty({
    example: 'DNI',
    description: 'Tipo de documento',
    enum: ['DNI', 'RUC'],
    required: false,
  })
  @IsOptional()
  @IsString()
  typeDocument: string;

  @ApiProperty({
    example: '12345678',
    required: false,
  })
  @IsOptional()
  @IsString()
  numberDocument: string;
}
