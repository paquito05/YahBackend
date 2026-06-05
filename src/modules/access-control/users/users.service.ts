// src/users/users.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(dto: CreateUserDto) {
    const userExists = await this.findByEmail(dto.email);
    if (userExists) {
      throw new BadRequestException('User already exists');
    }

    const user = this.userRepo.create({
      ...dto,
      passwordHash: dto.password,
    });

    return this.userRepo.save(user);
  }

  findAll() {
    return this.userRepo.find({
      where: { deletedAt: null },
    });
  }

  async findOne(id: number) {
    const user = await this.userRepo.findOne({
      where: { id, deletedAt: null },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(id: number, dto: UpdateUserDto) {
    const user = await this.findOne(id);
    Object.assign(user, dto);
    return this.userRepo.save(user);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    user.isActive = false;
    return this.userRepo.softRemove(user);
  }

  async findByEmail(email: string) {
    return this.userRepo.findOne({
      where: { email },
      relations: [
        'memberships',
        'memberships.membershipRoles',
        'memberships.membershipRoles.role',
        'memberships.membershipRoles.role.rolePermissions',
        'memberships.membershipRoles.role.rolePermissions.permission',
      ],
    });
  }
  async updatePassword(userId: number, newPassword: string) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);

    await this.userRepo.save(user);
  }
}
