import { Controller, Post, Body, Get, Header, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { WorkspaceUser } from './authorization.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login' })
  @ApiBody({ type: LoginDto })
  async login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Public()
  @Post('verify-credentials')
  @ApiOperation({ summary: 'Verify Credentials and return companies' })
  @ApiBody({ type: LoginDto })
  async verifyCredentials(@Body() dto: LoginDto) {
    return this.auth.verifyCredentials(dto);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token using a refresh token' })
  @ApiBody({
    schema: { type: 'object', properties: { refreshToken: { type: 'string' } } },
  })
  async refresh(@Body('refreshToken') refreshToken: string) {
    return this.auth.refresh(refreshToken);
  }

  @ApiBearerAuth('access-token')
  @Post('switch-workspace')
  @ApiOperation({ summary: 'Switch workspace and return new token' })
  @ApiBody({ schema: { type: 'object', properties: { companyId: { type: 'number' } } } })
  async switchWorkspace(@Req() req, @Body('companyId') companyId: number) {
    return this.auth.switchWorkspace(req.user.sub, companyId);
  }
  @ApiBearerAuth('access-token')
  @Get('my-companies')
  @ApiOperation({ summary: 'Get available companies for the logged in user' })
  async myCompanies(@Req() req) {
    return this.auth.getMyCompanies(req.user.sub);
  }

  @Get('session')
  @ApiBearerAuth('access-token')
  @Header('Cache-Control', 'no-store')
  getSession(@CurrentUser() user: WorkspaceUser): WorkspaceUser {
    return user;
  }
}
