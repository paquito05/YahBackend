import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { sign } from 'jsonwebtoken';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Session } from '../sessions/entities/session.entity';
import { UsersService } from 'src/modules/access-control/users/users.service';
import { LoginDto } from './dto/login.dto';
import { User } from 'src/modules/access-control/users/entities/user.entity';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @InjectRepository(Session)
    private readonly sessionRepo: Repository<Session>,
    private config: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    try {
      const user = await this.usersService.findByEmail(dto.email);

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      //  Solo para pruebas
      const isValid = dto.password === user.passwordHash;
      // const isValid = await bcrypt.compare(dto.password, user.passwordHash);

      if (!isValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // membership en la empresa
      const membership = user.memberships.find(
        (m) => m.companyId === dto.companyId && m.status === 'ACTIVE',
      );

      if (!membership) {
        throw new ForbiddenException('User has no access to this company');
      }

      // roles
      const roles = membership.membershipRoles.map((mr) => mr.role);

      // permissions
      const permissions = roles.flatMap((role) =>
        role.rolePermissions.map((rp) => rp.permission.code),
      );

      // GENERAR TOKENS (usa tu método)
      const { accessToken, refreshToken } = this.generateTokens(
        user,
        membership,
        roles,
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

  generateTokens(user: User, membership: any, roles: any[]) {
    const payload = {
      sub: user.id,
      email: user.email,
      companyId: membership.companyId,
      membershipId: membership.id,
      roles: roles.map((r) => r.name),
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
}
