import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { sign, verify } from 'jsonwebtoken';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Session } from '../sessions/entities/session.entity';
import { UsersService } from 'src/modules/access-control/users/users.service';
import { LoginDto } from './dto/login.dto';
import { User } from 'src/modules/access-control/users/entities/user.entity';
import { ConfigService } from '@nestjs/config';
import { CompaniesService } from '../../tenant/companies/companies.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @InjectRepository(Session)
    private readonly sessionRepo: Repository<Session>,
    private config: ConfigService,
    private readonly companiesService: CompaniesService,
  ) {}

  async login(dto: LoginDto) {
    try {
      const user = await this.usersService.findByEmail(dto.email);

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Hasheo desactivado: comparación directa en texto plano.
      // const isValid = await bcrypt.compare(dto.password, user.passwordHash || '');
      const isValid = dto.password === (user.passwordHash || '');

      if (!isValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const isSuperAdmin = user.memberships?.some(
        (m) =>
          m.status === 'ACTIVE' &&
          m.membershipRoles?.some((mr) =>
            mr.role?.rolePermissions?.some(
              (rp) =>
                rp.permission?.code === 'system.impersonate' ||
                rp.permission?.code === 'system.admin',
            ) || mr.role?.isGlobal === true,
          ),
      );

      let membership = user.memberships.find(
        (m) => m.companyId === dto.companyId && m.status === 'ACTIVE',
      );

      if (!membership && !isSuperAdmin) {
        throw new ForbiddenException('User has no access to this company');
      }

      let roles = [];
      let permissions = [];

      if (!membership && isSuperAdmin) {
        // Modo Impersonate (Soporte Técnico)
        membership = {
          id: 0,
          companyId: dto.companyId,
          userId: user.id,
          status: 'ACTIVE',
        } as any;
        roles = [{ name: 'Soporte Técnico (Admin)' }];
        permissions = ['*']; // El frontend y backend deberían estar preparados para entender '*' o listar todos los permisos si es necesario
      } else {
        roles = membership.membershipRoles.map((mr) => mr.role);
        permissions = roles.flatMap((role) =>
          role.rolePermissions.map((rp) => rp.permission.code),
        );
      }

      // GENERAR TOKENS (usa tu método)
      const { accessToken, refreshToken } = this.generateTokens(
        user,
        membership,
        roles,
        permissions,
      );

      // HASHEAR REFRESH TOKEN
      const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

      const expiresAt = await this.getExpirationDate(
        this.config.get('jwt.refresh.expiresIn'),
      );

      //  GUARDAR SESIÓN (solo refresh hash)
      await this.sessionRepo.save({
        userId: user.id,
        companyId: dto.companyId,
        refreshTokenHash,
        expiresAt,
      });

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.firstName,
        },
        companyId: dto.companyId,
        roles: roles.map((r) => r.name),
        permissions,
        isSuperAdmin,
      };
    } catch (error) {
      console.error('LOGIN ERROR:', {
        message: error?.message,
        stack: error?.stack,
        dto,
      });

      if (
        error instanceof UnauthorizedException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }

      throw new InternalServerErrorException('Error during login process');
    }
  }

  async switchWorkspace(userId: number, targetCompanyId: number) {
    const user = await this.usersService.findByIdWithRelations(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isSuperAdmin = user.memberships?.some(
      (m) =>
        m.status === 'ACTIVE' &&
        m.membershipRoles?.some((mr) =>
          mr.role?.rolePermissions?.some(
            (rp) => 
              rp.permission?.code === 'system.impersonate' ||
              rp.permission?.code === 'system.admin',
          ) || mr.role?.isGlobal === true,
        ),
    );

    let membership = user.memberships?.find(
      (m) => m.companyId === Number(targetCompanyId) && m.status === 'ACTIVE',
    );

    if (!membership && !isSuperAdmin) {
      throw new ForbiddenException('User has no access to this company');
    }

    let roles = [];
    let permissions = [];

    if (!membership && isSuperAdmin) {
      // Modo Impersonate (Soporte Técnico)
      membership = {
        id: 0,
        companyId: Number(targetCompanyId),
        userId: user.id,
        status: 'ACTIVE',
      } as any;
      roles = [{ name: 'Soporte Técnico (Admin)' }];
      permissions = ['*'];
    } else {
      roles = membership.membershipRoles.map((mr) => mr.role);
      permissions = roles.flatMap((role) =>
        role.rolePermissions.map((rp) => rp.permission.code),
      );
    }

    const { accessToken, refreshToken } = this.generateTokens(
      user,
      membership,
      roles,
      permissions,
    );

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    const expiresAt = await this.getExpirationDate(
      this.config.get('jwt.refresh.expiresIn'),
    );

    await this.sessionRepo.save({
      userId: user.id,
      companyId: targetCompanyId,
      refreshTokenHash,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken,
      companyId: Number(targetCompanyId),
      roles: roles.map((r) => r.name),
      permissions,
      isSuperAdmin,
    };
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    let payload: any;
    try {
      payload = verify(refreshToken, this.config.get('jwt.refresh.secret'));
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const userId = Number(payload.sub);
    const companyId = Number(payload.companyId);

    const sessions = await this.sessionRepo.find({
      where: { userId, companyId, revokedAt: IsNull() },
      order: { createdAt: 'DESC' },
    });

    let session = null;
    for (const s of sessions) {
      if (await bcrypt.compare(refreshToken, s.refreshTokenHash)) {
        session = s;
        break;
      }
    }

    if (!session) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    if (session.expiresAt && new Date(session.expiresAt).getTime() < Date.now()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const user = await this.usersService.findByIdWithRelations(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isSuperAdmin = user.memberships?.some(
      (m) =>
        m.status === 'ACTIVE' &&
        m.membershipRoles?.some((mr) =>
          mr.role?.rolePermissions?.some(
            (rp) =>
              rp.permission?.code === 'system.impersonate' ||
              rp.permission?.code === 'system.admin',
          ) || mr.role?.isGlobal === true,
        ),
    );

    let membership = user.memberships?.find(
      (m) => m.companyId === companyId && m.status === 'ACTIVE',
    );

    if (!membership && !isSuperAdmin) {
      throw new ForbiddenException('User has no access to this company');
    }

    let roles = [];
    let permissions = [];

    if (!membership && isSuperAdmin) {
      membership = {
        id: 0,
        companyId,
        userId: user.id,
        status: 'ACTIVE',
      } as any;
      roles = [{ name: 'Soporte Técnico (Admin)' }];
      permissions = ['*'];
    } else {
      roles = membership.membershipRoles.map((mr) => mr.role);
      permissions = roles.flatMap((role) =>
        role.rolePermissions.map((rp) => rp.permission.code),
      );
    }

    const { accessToken, refreshToken: newRefreshToken } = this.generateTokens(
      user,
      membership,
      roles,
      permissions,
    );

    const refreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
    const expiresAt = await this.getExpirationDate(
      this.config.get('jwt.refresh.expiresIn'),
    );

    await this.sessionRepo.update(session.id, { revokedAt: new Date() });

    await this.sessionRepo.save({
      userId: user.id,
      companyId,
      refreshTokenHash,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.firstName,
      },
      companyId,
      roles: roles.map((r) => r.name),
      permissions,
      isSuperAdmin,
    };
  }

  async verifyCredentials(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Hasheo desactivado: comparación directa en texto plano.
    // const stored = user.passwordHash || '';
    // const isBcryptHash = /^\$2[abxy]\$\d{2}\$/.test(stored);
    //
    // let isValid = false;
    // if (isBcryptHash) {
    //   isValid = await bcrypt.compare(dto.password, stored);
    // } else {
    //   isValid = stored.length > 0 && dto.password === stored;
    // }

    const stored = user.passwordHash || '';
    const isValid = stored.length > 0 && dto.password === stored;

    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isSuperAdmin = user.memberships?.some(
      (m) =>
        m.status === 'ACTIVE' &&
        m.membershipRoles?.some((mr) =>
          mr.role?.rolePermissions?.some(
            (rp) =>
              rp.permission?.code === 'system.impersonate' ||
              rp.permission?.code === 'system.admin',
          ) || mr.role?.isGlobal === true,
        ),
    );

    let companiesToReturn = [];

    if (isSuperAdmin) {
      // Impersonate mode: Return all active companies
      const allCompanies = await this.companiesService.findAll();
      companiesToReturn = allCompanies.map((c) => ({
        companyId: c.id,
        companyName: c.name,
        legalName: c.legalName,
        status: c.status,
      }));
    } else {
      const activeMemberships =
        user.memberships?.filter((m) => m.status === 'ACTIVE') || [];
      if (activeMemberships.length === 0) {
        throw new ForbiddenException('User has no active companies');
      }
      companiesToReturn = activeMemberships.map((m) => ({
        companyId: m.company?.id,
        companyName: m.company?.name,
        legalName: m.company?.legalName,
        status: m.company?.status,
      }));
    }

    return {
      userId: user.id,
      email: user.email,
      name: user.firstName,
      companies: companiesToReturn,
      isSuperAdmin,
    };
  }

  generateTokens(
    user: User,
    membership: any,
    roles: any[],
    permissions: string[],
  ) {
    const payload = {
      sub: user.id,
      email: user.email,
      companyId: membership.companyId,
      membershipId: membership.id,
      roles: roles.map((r) => r.name),
      permissions: permissions,
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = sign(payload, this.config.get('jwt.refresh.secret'), {
      expiresIn: this.config.get('jwt.refresh.expiresIn'),
    });

    return { accessToken, refreshToken };
  }

  async getExpirationDate(expiresIn: string): Promise<Date> {
    const now = new Date();

    const value = parseInt(expiresIn);
    if (expiresIn.includes('d')) {
      now.setDate(now.getDate() + value);
    } else if (expiresIn.includes('h')) {
      now.setHours(now.getHours() + value);
    } else if (expiresIn.includes('m')) {
      now.setMinutes(now.getMinutes() + value);
    }

    return now;
  }

  async getMyCompanies(userId: number) {
    const user = await this.usersService.findByIdWithRelations(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isSuperAdmin = user.memberships?.some(
      (m) =>
        m.status === 'ACTIVE' &&
        m.membershipRoles?.some((mr) =>
          mr.role?.rolePermissions?.some(
            (rp) => 
              rp.permission?.code === 'system.impersonate' ||
              rp.permission?.code === 'system.admin',
          ) || mr.role?.isGlobal === true,
        ),
    );

    let companiesToReturn = [];

    if (isSuperAdmin) {
      const allCompanies = await this.companiesService.findAll();
      companiesToReturn = allCompanies
        .filter((c) => c.status === 'ACTIVE')
        .map((c) => ({
          companyId: c.id,
          companyName: c.name,
          legalName: c.legalName,
          status: c.status,
        }));
    } else {
      const activeMemberships =
        user.memberships?.filter((m) => m.status === 'ACTIVE') || [];
      companiesToReturn = activeMemberships.map((m) => ({
        companyId: m.company?.id,
        companyName: m.company?.name,
        legalName: m.company?.legalName,
        status: m.company?.status,
      }));
    }

    return companiesToReturn;
  }
}
