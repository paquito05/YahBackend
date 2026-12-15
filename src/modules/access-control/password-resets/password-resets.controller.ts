import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { PasswordResetsService } from './password-resets.service';
import { CreatePasswordResetDto } from './dto/create-password-reset.dto';
import { ConfirmPasswordResetDto } from './dto/confirm-password-reset.dto';

@ApiTags('Password Resets')
@Public()
@Controller('password-resets')
export class PasswordResetsController {
  constructor(private readonly service: PasswordResetsService) {}

  @Post('request')
  @ApiOperation({ summary: 'Solicitar reset de contraseña' })
  request(@Body() dto: CreatePasswordResetDto) {
    return this.service.create(dto.email);
  }

  @Post('confirm')
  @ApiOperation({ summary: 'Confirmar nueva contraseña' })
  confirm(@Body() dto: ConfirmPasswordResetDto) {
    return this.service.confirm(dto.token, dto.newPassword);
  }
}
