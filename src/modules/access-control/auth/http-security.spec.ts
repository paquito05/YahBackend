import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as request from 'supertest';
import * as cookieParser from 'cookie-parser';
import { ResponseInterceptor } from '../../../common/interceptors/response.interceptor';
import { configureHttpRateLimits } from '../../../common/http-rate-limit';
import { ReportsController } from '../../reports/controllers/reports.controller';
import { ReportsService } from '../../reports/services/reports.service';
import { TablesController } from '../../tables/controllers/table.controller';
import { TablesService } from '../../tables/services/table.service';
import { User } from '../users/entities/user.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthorizationService } from './authorization.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PermissionGuard } from './guards/permission.guard';
import { JwtStrategy } from './strategies/jwt.strategy';

describe('Controles HTTP de YahBackend', () => {
  const jwt = new JwtService({ secret: 'secret-only-for-local-jest' });
  const repo = { findOne: jest.fn() };
  const reportsService = {
    getDashboardData: jest.fn().mockResolvedValue({ ok: true }),
  };
  const authService = { login: jest.fn().mockResolvedValue({ accessToken: 'demo', refreshToken: 'refresh' }) };
  const tablesService = { update: jest.fn().mockResolvedValue({ id: 8 }) };
  const authLimit = process.env.AUTH_RATE_LIMIT_PER_MINUTE;
  const generalLimit = process.env.RATE_LIMIT_PER_MINUTE;
  const trustedProxies = process.env.TRUST_PROXY_CIDRS;
  let app: NestExpressApplication;

  const accessToken = (companyId = 10) =>
    jwt.sign(
      {
        sub: 1,
        companyId,
        roles: ['SaaS Super Admin'],
        permissions: ['*', 'system.admin'],
      },
      { expiresIn: '5m' },
    );

  function membership(permissions: string[], status = 'ACTIVE') {
    return {
      id: 5,
      companyId: 10,
      status,
      membershipRoles: [
        {
          role: {
            companyId: 10,
            name: 'Caja',
            isGlobal: false,
            rolePermissions: permissions.map((code) => ({
              permission: { code, isActive: true },
            })),
          },
        },
      ],
    };
  }

  beforeEach(async () => {
    repo.findOne.mockReset().mockResolvedValue({
      id: 1,
      email: 'demo@example.test',
      memberships: [membership([])],
    });
    reportsService.getDashboardData.mockClear();
    tablesService.update.mockClear();
    process.env.AUTH_RATE_LIMIT_PER_MINUTE = '2';
    process.env.RATE_LIMIT_PER_MINUTE = '12';
    delete process.env.TRUST_PROXY_CIDRS;
    const module = await Test.createTestingModule({
      controllers: [AuthController, ReportsController, TablesController],
      providers: [
        JwtStrategy,
        AuthorizationService,
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: PermissionGuard },
        {
          provide: ConfigService,
          useValue: new ConfigService({
            JWT_ACCESS_SECRET: 'secret-only-for-local-jest',
          }),
        },
        { provide: getRepositoryToken(User), useValue: repo },
        { provide: AuthService, useValue: authService },
        { provide: ReportsService, useValue: reportsService },
        { provide: TablesService, useValue: tablesService },
      ],
    }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    app.use(cookieParser());
    app.useGlobalInterceptors(new ResponseInterceptor());
    configureHttpRateLimits(app);
    await app.init();
  });

  afterEach(async () => {
    await app?.close();
    for (const [name, original] of Object.entries({
      AUTH_RATE_LIMIT_PER_MINUTE: authLimit,
      RATE_LIMIT_PER_MINUTE: generalLimit,
      TRUST_PROXY_CIDRS: trustedProxies,
    })) {
      if (original === undefined) delete process.env[name];
      else process.env[name] = original;
    }
  });

  it('exige autenticación y no recupera datos protegidos sin sesión', async () => {
    await request(app.getHttpServer()).get('/reports/dashboard').expect(401);
    expect(reportsService.getDashboardData).not.toHaveBeenCalled();
    expect(repo.findOne).not.toHaveBeenCalled();
  });

  it('aplica permisos vigentes y obtiene el rol desde el servidor', async () => {
    const token = accessToken();
    await request(app.getHttpServer())
      .get('/reports/dashboard')
      .auth(token, { type: 'bearer' })
      .expect(403);

    const session = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', 'access_token=' + token)
      .expect('Cache-Control', 'no-store')
      .expect(200);
    expect(session.body.data).toMatchObject({
      userId: 1,
      roles: ['Caja'],
      permissions: [],
      isSuperAdmin: false,
    });
    expect(repo.findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1, isActive: true },
      }),
    );

    repo.findOne.mockResolvedValue({
      id: 1,
      memberships: [membership(['dashboard.view'])],
    });
    await request(app.getHttpServer())
      .get('/reports/dashboard?companyId=99')
      .auth(token, { type: 'bearer' })
      .expect(200);
    expect(reportsService.getDashboardData).toHaveBeenCalledWith(10, undefined);
  });

  it('separa el estado operativo de la administración de una mesa', async () => {
    repo.findOne.mockResolvedValue({ id: 1, memberships: [membership(['pos.mesas'])] });
    const cookie = 'access_token=' + accessToken();
    const server = app.getHttpServer();
    await request(server).patch('/tables/8').set('Cookie', cookie).send({ capacity: 4 }).expect(403);
    await request(server).patch('/tables/8').set('Cookie', cookie).send({ companyId: 99, state: 'available' }).expect(403);
    await request(server).patch('/tables/8').set('Cookie', cookie).send({ state: 'available' }).expect(200);
    expect(tablesService.update).toHaveBeenCalledTimes(1);
    expect(tablesService.update).toHaveBeenCalledWith(8, { state: 'available' }, 10);
  });

  it('rechaza una sesión cuando la membresía está desactivada', async () => {
    repo.findOne.mockResolvedValue({
      id: 1,
      memberships: [membership(['dashboard.view'], 'INACTIVE')],
    });
    await request(app.getHttpServer())
      .get('/auth/session')
      .auth(accessToken(), { type: 'bearer' })
      .expect(401);
  });

  it('limita el inicio de sesión e indica cuándo reintentar', async () => {
    const server = app.getHttpServer();
    await request(server).post('/auth/login').expect(201);
    await request(server).post('/auth/login').expect(201);
    await request(server)
      .post('/auth/login')
      .expect('Retry-After', /\d+/)
      .expect(429);
  });

  it('cuenta peticiones HTTP aunque falte la autenticación', async () => {
    const server = app.getHttpServer();
    for (let i = 0; i < 12; i += 1) {
      await request(server).get('/auth/session').expect(401);
    }
    await request(server).get('/auth/session').expect(429);
  });
});
