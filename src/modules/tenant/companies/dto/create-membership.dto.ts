import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';

export class CreateMembershipDto {
  @ApiProperty({ example: 1, description: 'ID del usuario' })
  @IsInt()
  userId: number;

  @ApiProperty({ example: 1, description: 'ID de la empresa' })
  @IsInt()
  companyId: number;

  @ApiProperty({
    example: true,
    description: 'Es dueño de la empresa',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isOwner?: boolean;

  @ApiProperty({
    example: 'ACTIVE',
    description: 'Estado de la membresía',
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: 'ACTIVE' | 'INACTIVE';
}
