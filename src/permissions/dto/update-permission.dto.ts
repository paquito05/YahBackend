import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdatePermissionDto {
  @ApiPropertyOptional({ example: 'Editar usuarios' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'users.update' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({
    example: 'Permite editar usuarios',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
