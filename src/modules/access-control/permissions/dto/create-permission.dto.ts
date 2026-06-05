import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreatePermissionDto {
  @ApiProperty({ example: 'Crear usuarios' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'USER_CREATE' })
  @IsString()
  code: string;

  @ApiProperty({
    example: 'Permite crear usuarios dentro de una empresa',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}
