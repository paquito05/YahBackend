import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsDateString } from 'class-validator';

export class CreateSessionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  userId: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  companyId?: number;

  @ApiProperty({ example: 'hashed_refresh_token_here' })
  @IsString()
  refreshTokenHash: string;

  @ApiProperty({ example: '2026-02-01T00:00:00Z' })
  @IsDateString()
  expiresAt: string;

  @ApiPropertyOptional({ example: '192.168.1.10' })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({ example: 'Chrome / Windows' })
  @IsOptional()
  @IsString()
  userAgent?: string;
}
