import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

// Hasheo desactivado: contraseñas en texto plano.
// import * as bcrypt from 'bcrypt';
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

  private isSystemAdmin(user: any): boolean {
    const perms = Array.isArray(user?.permissions) ? user.permissions : [];
    return perms.includes('*') || perms.includes('system.admin');
  }

  async create(dto: CreateUserDto, CurrentUser: any) {
    const isSysAdmin = this.isSystemAdmin(CurrentUser);
    const targetCompanyId =
      dto.companyId !== undefined ? Number(dto.companyId) : Number(CurrentUser.companyId);

    if (!isSysAdmin && targetCompanyId !== Number(CurrentUser.companyId)) {
      throw new BadRequestException('No tienes permiso para crear usuarios en otra empresa');
    }

    const companies = await this.companiesService.findAll();
    if (!companies.some((c) => c.id === targetCompanyId)) {
      throw new BadRequestException('Empresa no encontrada');
    }

    if (dto.roleId) {
      const role = await this.rolesService.findOne(dto.roleId);
      if (role.companyId !== targetCompanyId) {
        throw new BadRequestException('El rol no pertenece a la empresa seleccionada');
      }
    }

    let user = await this.findByEmail(dto.email);

    if (user) {
      // Si el usuario existe, verificamos si ya está en la empresa actual
      const alreadyInCompany = user.memberships?.some(
        (m) => m.companyId === targetCompanyId
      );
      if (alreadyInCompany) {
        throw new BadRequestException('El correo ya está registrado en esta empresa');
      }
      
      // Actualizamos sus datos básicos si los mandaron (opcional)
      if (dto.firstName) user.firstName = dto.firstName;
      if (dto.lastName) user.lastName = dto.lastName;
      if (dto.phone) user.phone = dto.phone;
      if (dto.password) {
        // Hasheo desactivado: se guarda en texto plano.
        // user.passwordHash = await bcrypt.hash(dto.password, 10);
        user.passwordHash = dto.password;
      }
      
      user = await this.userRepo.save(user);
    } else {
      // Si no existe, lo creamos
      // Hasheo desactivado: se guarda en texto plano.
      // const passwordHash = dto.password ? await bcrypt.hash(dto.password, 10) : undefined;
      const passwordHash = dto.password ? dto.password : undefined;
      const { password, ...dtoWithoutPassword } = dto as any;
      const newUser = this.userRepo.create({
        ...dtoWithoutPassword,
        passwordHash,
      } as DeepPartial<User>);
      user = await this.userRepo.save(newUser);
    }

    const membership = await this.companiesService.createMembership({
      userId: user.id,
      companyId: targetCompanyId,
    });

    if (dto.roleId) {
      await this.rolesService.createMembershipRole({
        membershipId: membership.id,
        roleId: dto.roleId,
      });
    }

    delete user.passwordHash;
    return user;
  }

  findAll() {
    return this.userRepo.find({
      where: { deletedAt: null },
      relations: [
        'memberships',
        'memberships.company',
        'memberships.membershipRoles',
        'memberships.membershipRoles.role',
      ],
      order: { id: 'ASC' },
    });
  }

  async findUserByCompany(companyId: number) {
    return this.userRepo.find({
      where: {
        deletedAt: null,
        memberships: {
          companyId: companyId,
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

    const isSysAdmin = this.isSystemAdmin(currentUser);
    const targetCompanyId =
      dto.companyId !== undefined && isSysAdmin
        ? Number(dto.companyId)
        : Number(currentUser?.companyId);

    if (dto.roleId !== undefined && targetCompanyId) {
      const membership = user.memberships.find(m => m.companyId === targetCompanyId);
      if (membership) {
        const role = await this.rolesService.findOne(dto.roleId);
        if (role.companyId !== targetCompanyId) {
          throw new BadRequestException('El rol no pertenece a la empresa del usuario');
        }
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

    if ((dto as any).password) {
      // Hasheo desactivado: se guarda en texto plano.
      // (dto as any).passwordHash = await bcrypt.hash((dto as any).password, 10);
      (dto as any).passwordHash = (dto as any).password;
    }

  delete (dto as any).roleId;
  delete (dto as any).password;
  delete (dto as any).companyId;

  Object.assign(user, dto);
  const saved = await this.userRepo.save(user);
  delete (saved as any).passwordHash;
  return saved;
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

    // Hasheo desactivado: se guarda en texto plano.
    // user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = newPassword;

    await this.userRepo.save(user);
  }
}
