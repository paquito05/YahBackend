import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional } from 'class-validator';

export class UpdateMembershipRoleDto {
  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @IsInt()
  membershipId?: number;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @IsInt()
  roleId?: number;
}
