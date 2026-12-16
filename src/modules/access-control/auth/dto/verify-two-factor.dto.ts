import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MinLength } from 'class-validator';

export class VerifyTwoFactorDto {
  @ApiProperty({ description: 'Token temporal emitido por verify-credentials' })
  @IsString()
  @MinLength(10)
  tempToken: string;

  @ApiProperty({ example: '482910', description: 'Código OTP de 6 dígitos' })
  @IsString()
  @Matches(/^\d{6}$/, {
    message: 'El código debe contener 6 dígitos numéricos',
  })
  code: string;
}
