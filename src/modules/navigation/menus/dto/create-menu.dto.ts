import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsBoolean } from 'class-validator';

export class CreateMenuDto {
  @ApiProperty({ example: 'Usuarios' })
  @IsString()
  label: string;

  @ApiPropertyOptional({ example: 'menu' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ example: 'users' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ example: '/users' })
  @IsOptional()
  @IsString()
  path?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  parentId?: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  companyId: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
