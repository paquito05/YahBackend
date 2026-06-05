import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { PasswordReset } from './entities/password-reset.entity';
import { UsersService } from '../users/users.service';
import * as crypto from 'crypto';

@Injectable()
export class PasswordResetsService {
  constructor(
    @InjectRepository(PasswordReset)
    private readonly repo: Repository<PasswordReset>,
    private readonly usersService: UsersService,
  ) {}

  async create(email: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      //  No revelar si existe o no
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.hash(token);

    const reset = this.repo.create({
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 1000 * 60 * 30), // 30 min
    });

    await this.repo.save(reset);

    //  aquí luego envías email
    return { token }; // solo para desarrollo
  }

  async confirm(token: string, newPassword: string) {
    const tokenHash = this.hash(token);

    const reset = await this.repo.findOne({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: MoreThan(new Date()),
      },
      relations: ['user'],
    });

    if (!reset) {
      throw new BadRequestException('Invalid or expired token');
    }

    await this.usersService.updatePassword(reset.userId, newPassword);

    reset.usedAt = new Date();
    await this.repo.save(reset);
  }

  private hash(value: string): string {
    return crypto.createHash('sha256').update(value).digest('hex');
  }
}
