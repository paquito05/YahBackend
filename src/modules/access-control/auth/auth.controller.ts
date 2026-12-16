import { Controller, Post, Body, Get, Header, Req, Res, UnauthorizedException } from '@nestjs/common';
import { Response, Request } from 'express';
import { randomUUID } from 'crypto';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from './decorators/public.decorator';
import { WorkspaceUser } from './authorization.service';
import { VerifyTwoFactorDto } from './dto/verify-two-factor.dto';
import { ResendTwoFactorDto } from './dto/resend-two-factor.dto';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

const ACCESS_COOKIE = 'access_token';
const REFRESH_COOKIE = 'refresh_token';
const CSRF_COOKIE = 'XSRF-TOKEN';

function isSecure() {
  return process.env.NODE_ENV === 'production';
}

function cookieBase() {
  const secure = isSecure();
  return {
    httpOnly: true as const,
    secure,
    sameSite: 'lax' as const,
    path: '/',
  };
}

function parseDurationMs(value: string | undefined, fallbackMs: number): number {
  if (!value) return fallbackMs;
  const match = String(value).trim().match(/^(\d+)([smhd])$/i);
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const mult: Record<string, number> = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return amount * (mult[unit] || fallbackMs);
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  private setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
    const accessMaxAge = parseDurationMs(process.env.JWT_ACCESS_EXPIRES, 15 * 60 * 1000);
    const refreshMaxAge = parseDurationMs(process.env.JWT_REFRESH_EXPIRES, 7 * 24 * 60 * 60 * 1000);
    const base = cookieBase();
    res.cookie(ACCESS_COOKIE, accessToken, { ...base, maxAge: accessMaxAge });
    res.cookie(REFRESH_COOKIE, refreshToken, { ...base, maxAge: refreshMaxAge });
    // Non-HttpOnly CSRF token for double-submit pattern (read by client, sent as header).
    res.cookie(CSRF_COOKIE, randomUUID(), {
      httpOnly: false,
      secure: isSecure(),
      sameSite: 'lax',
      path: '/',
      maxAge: refreshMaxAge,
    });
  }

  private clearAuthCookies(res: Response) {
    const base = cookieBase();
    res.clearCookie(ACCESS_COOKIE, base);
    res.clearCookie(REFRESH_COOKIE, base);
    res.clearCookie(CSRF_COOKIE, { httpOnly: false, secure: isSecure(), sameSite: 'lax', path: '/' });
  }

  private sanitizeAuthResponse(data: any) {
    if (!data || typeof data !== 'object') return data;
    const { accessToken, refreshToken, ...rest } = data;
    return rest;
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login' })
  @ApiBody({ type: LoginDto })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const data = await this.auth.login(dto);
    this.setAuthCookies(res, data.accessToken, data.refreshToken);
    return this.sanitizeAuthResponse(data);
  }

  @Public()
  @Post('verify-credentials')
  @ApiOperation({ summary: 'Verify Credentials and return companies' })
  @ApiBody({ type: LoginDto })
  async verifyCredentials(@Body() dto: LoginDto) {
    return this.auth.verifyCredentials(dto);
  }

  @Public()
  @Post('verify-2fa')
  @ApiOperation({ summary: 'Verify 2FA OTP code and return companies' })
  @ApiBody({ type: VerifyTwoFactorDto })
  async verifyTwoFactor(@Body() dto: VerifyTwoFactorDto) {
    return this.auth.verifyTwoFactor(dto);
  }

  @Public()
  @Post('resend-2fa')
  @ApiOperation({ summary: 'Resend 2FA OTP code by email' })
  @ApiBody({ type: ResendTwoFactorDto })
  async resendTwoFactor(@Body() dto: ResendTwoFactorDto) {
    return this.auth.resendTwoFactor(dto);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token using a refresh token cookie' })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.[REFRESH_COOKIE] || (req.body as any)?.refreshToken;
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }
    const data = await this.auth.refresh(refreshToken);
    this.setAuthCookies(res, data.accessToken, data.refreshToken);
    return this.sanitizeAuthResponse(data);
  }

  @Post('switch-workspace')
  @ApiOperation({ summary: 'Switch workspace and return new token' })
  @ApiBody({ schema: { type: 'object', properties: { companyId: { type: 'number' } } } })
  async switchWorkspace(@Req() req, @Body('companyId') companyId: number, @Res({ passthrough: true }) res: Response) {
    const data = await this.auth.switchWorkspace(req.user.sub, companyId);
    this.setAuthCookies(res, data.accessToken, data.refreshToken);
    return this.sanitizeAuthResponse(data);
  }

  @Public()
  @Post('logout')
  @ApiOperation({ summary: 'Logout and clear auth cookies' })
  async logout(@Res({ passthrough: true }) res: Response) {
    this.clearAuthCookies(res);
    return { message: 'Logged out' };
  }

  @Get('my-companies')
  @ApiOperation({ summary: 'Get available companies for the logged in user' })
  async myCompanies(@Req() req) {
    return this.auth.getMyCompanies(req.user.sub);
  }

  @Get(['me', 'session'])
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Get current authenticated session context' })
  me(@Req() req: Request & { user: WorkspaceUser }) {
    const { sub, email, firstName, lastName, companyId, roles, permissions, isSuperAdmin } = req.user;
    return { userId: sub, email, firstName, lastName, companyId, roles, permissions, isSuperAdmin };
  }
}
