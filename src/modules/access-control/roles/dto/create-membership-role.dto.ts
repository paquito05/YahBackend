import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class CreateMembershipRoleDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  membershipId: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  roleId: number;
}
