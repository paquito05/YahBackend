import { Controller, Post, Body, UseGuards, Get, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { VerifyTwoFactorDto } from './dto/verify-two-factor.dto';
import { ResendTwoFactorDto } from './dto/resend-two-factor.dto';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login' })
  @ApiBody({ type: LoginDto })
  async login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post('verify-credentials')
  @ApiOperation({ summary: 'Verify Credentials and return companies' })
  @ApiBody({ type: LoginDto })
  async verifyCredentials(@Body() dto: LoginDto) {
    return this.auth.verifyCredentials(dto);
  }

  @Post('verify-2fa')
  @ApiOperation({ summary: 'Verify 2FA OTP code and return companies' })
  @ApiBody({ type: VerifyTwoFactorDto })
  async verifyTwoFactor(@Body() dto: VerifyTwoFactorDto) {
    return this.auth.verifyTwoFactor(dto);
  }

  @Post('resend-2fa')
  @ApiOperation({ summary: 'Resend 2FA OTP code by email' })
  @ApiBody({ type: ResendTwoFactorDto })
  async resendTwoFactor(@Body() dto: ResendTwoFactorDto) {
    return this.auth.resendTwoFactor(dto);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token using a refresh token' })
  @ApiBody({
    schema: { type: 'object', properties: { refreshToken: { type: 'string' } } },
  })
  async refresh(@Body('refreshToken') refreshToken: string) {
    return this.auth.refresh(refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('switch-workspace')
  @ApiOperation({ summary: 'Switch workspace and return new token' })
  @ApiBody({ schema: { type: 'object', properties: { companyId: { type: 'number' } } } })
  async switchWorkspace(@Req() req, @Body('companyId') companyId: number) {
    return this.auth.switchWorkspace(req.user.sub, companyId);
  }
  @UseGuards(JwtAuthGuard)
  @Get('my-companies')
  @ApiOperation({ summary: 'Get available companies for the logged in user' })
  async myCompanies(@Req() req) {
    return this.auth.getMyCompanies(req.user.sub);
  }
}
