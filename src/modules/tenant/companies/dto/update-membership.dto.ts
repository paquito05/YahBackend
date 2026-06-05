import { PartialType } from '@nestjs/mapped-types';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateMembershipDto } from './create-membership.dto';

export class UpdateMembershipDto extends PartialType(CreateMembershipDto) {
  @ApiPropertyOptional({
    example: 'ACTIVE | INACTIVE',
  })
  status?: 'ACTIVE' | 'INACTIVE';
}
