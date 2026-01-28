import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class UpdateSessionDto {
  @ApiPropertyOptional({
    example: '2026-01-20T20:00:00Z',
    description: 'Fecha de revocación',
  })
  @IsOptional()
  @IsDateString()
  revokedAt?: string;
}
