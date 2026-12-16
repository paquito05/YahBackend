import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ResendTwoFactorDto {
  @ApiProperty({ description: 'Token temporal emitido por verify-credentials' })
  @IsString()
  @MinLength(10)
  tempToken: string;
}
