import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional } from 'class-validator';

export class UpdateMenuPermissionDto {
  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsInt()
  menuId?: number;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsInt()
  permissionId?: number;
}
