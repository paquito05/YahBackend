import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class CreateCompanyDto {
  
  @ApiProperty({example: 'Yah Solutions',description: 'Nombre comercial de la empresa'})
  @IsString()
  @Length(2, 150)
  name: string;

  @ApiProperty({example: 'Yah Solutions SAC',required: false,})
  @IsOptional()
  @IsString()
  legalName?: string;

  @ApiProperty({example: '20601234567',required: false,})
  @IsOptional()
  @IsString()
  documentNumber?: string;

  @ApiProperty({example: 'Calle Miraflores 123',required: false,})
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({example: '987654321',required: false,})
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({example: 'correo@empresa.com',required: false,})
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({example: 'https://logo.png',required: false,})
  @IsOptional()
  @IsString()
  logoUrl?: string;

  @ApiProperty({example: 'admin@empresa.com', required: false, description: 'Correo del administrador principal'})
  @IsOptional()
  @IsString()
  adminEmail?: string;

  @ApiProperty({example: 'password123', required: false, description: 'Contraseña del administrador principal'})
  @IsOptional()
  @IsString()
  adminPassword?: string;
}
