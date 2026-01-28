import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class CreateMenuPermissionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  menuId: number;

  @ApiProperty({ example: 3 })
  @IsInt()
  permissionId: number;
}
