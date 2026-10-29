// src/users/dto/create-user.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength, IsBoolean, IsInt } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    example: 'juan@mail.com',
    description: 'Email único del usuario',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: '123456',
    minLength: 6,
    description: 'Contraseña en texto plano (luego se hashea)',
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({
    example: 'Juan',
    required: false,
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({
    example: 'Pérez',
    required: false,
  })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({
    example: '999999999',
    required: false,
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    example: 1,
    description: 'ID del rol a asignar',
    required: false,
  })
  @IsOptional()
  roleId?: number;

  @ApiProperty({
    example: true,
    description: 'Estado activo o inactivo',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    example: 15,
    description: 'Empresa destino (solo super admin)',
    required: false,
  })
  @IsOptional()
  @IsInt()
  companyId?: number;
}
