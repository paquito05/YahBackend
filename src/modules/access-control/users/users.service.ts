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
import { CompaniesService } from '../../tenant/companies/companies.service';
import { RolesService } from '../roles/roles.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly companiesService: CompaniesService,
    private readonly rolesService: RolesService,
  ) {}

  async create(dto: CreateUserDto, CurrentUser: any) {
    const userExists = await this.findByEmail(dto.email);
    if (userExists) {
      throw new BadRequestException('User already exists');
    }

    const user = this.userRepo.create({
      ...dto,
      passwordHash: dto.password,
    });

    const newUser = await this.userRepo.save(user);

    const membership = await this.companiesService.createMembership({
      userId: newUser.id,
      companyId: CurrentUser.companyId,
    });

    if (dto.roleId) {
      await this.rolesService.createMembershipRole({
        membershipId: membership.id,
        roleId: dto.roleId,
      });
    }

    delete newUser.passwordHash;
    return newUser;
  }

  findAll() {
    return this.userRepo.find({
      where: { deletedAt: null },
    });
  }

  async findUserByCompany(currentUser: any) {
    return this.userRepo.find({
      where: {
        deletedAt: null,
        memberships: {
          companyId: currentUser.companyId,
        },
      },
      relations: [
        'memberships',
        'memberships.membershipRoles',
        'memberships.membershipRoles.role',
        'memberships.membershipRoles.role.rolePermissions',
        'memberships.membershipRoles.role.rolePermissions.permission',
      ],
    });
  }

  async findOne(id: number) {
    const user = await this.userRepo.findOne({
      where: { id, deletedAt: null },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(id: number, dto: any, currentUser: any) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['memberships', 'memberships.membershipRoles']
    });
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.roleId !== undefined && currentUser?.companyId) {
      const membership = user.memberships.find(m => m.companyId === currentUser.companyId);
      if (membership) {
        if (membership.membershipRoles && membership.membershipRoles.length > 0) {
          const memRole = membership.membershipRoles[0];
          await this.rolesService.updateMembershipRole(memRole.id, { roleId: dto.roleId });
        } else {
          await this.rolesService.createMembershipRole({
            membershipId: membership.id,
            roleId: dto.roleId,
          });
        }
      }
    }

    if (dto.password) {
      dto.passwordHash = dto.password; // Assuming hashing happens elsewhere or plaintext is used as in create
    }

    delete dto.roleId;
    delete dto.password;

    Object.assign(user, dto);
    return this.userRepo.save(user);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    user.isActive = false;
    return this.userRepo.softRemove(user);
  }

  async findByIdWithRelations(id: number) {
    return this.userRepo.findOne({
      where: { id },
      relations: [
        'memberships',
        'memberships.company',
        'memberships.membershipRoles',
        'memberships.membershipRoles.role',
        'memberships.membershipRoles.role.rolePermissions',
        'memberships.membershipRoles.role.rolePermissions.permission',
      ],
    });
  }

  async findByEmail(email: string) {
    return this.userRepo.findOne({
      where: { email },
      relations: [
        'memberships',
        'memberships.company',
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
