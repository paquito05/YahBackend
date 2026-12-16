import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';

export interface WorkspaceUser {
  sub: number;
  email: string;
  firstName: string | null;
  lastName: string | null;
  companyId: number;
  membershipId: number | null;
  roles: string[];
  permissions: string[];
  isSuperAdmin: boolean;
}

@Injectable()
export class AuthorizationService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async getWorkspaceUser(
    userId: number,
    companyId: number,
  ): Promise<WorkspaceUser | null> {
    if (
      !Number.isSafeInteger(userId) ||
      userId < 1 ||
      !Number.isSafeInteger(companyId) ||
      companyId < 1
    )
      return null;

    const user = await this.usersRepo.findOne({
      where: { id: userId, isActive: true },
      relations: [
        'memberships',
        'memberships.membershipRoles',
        'memberships.membershipRoles.role',
        'memberships.membershipRoles.role.rolePermissions',
        'memberships.membershipRoles.role.rolePermissions.permission',
      ],
    });
    if (!user) return null;

    const memberships = user.memberships.filter(
      ({ status }) => status === 'ACTIVE',
    );
    const membership = memberships.find(
      (entry) => entry.companyId === companyId,
    );
    const roles = (membership?.membershipRoles ?? [])
      .map(({ role }) => role)
      .filter(
        (role) => role?.companyId === companyId || role?.isGlobal === true,
      );
    const permissions = roles.flatMap(({ rolePermissions }) =>
      rolePermissions
        .filter(({ permission }) => permission.isActive)
        .map(({ permission }) => permission.code),
    );
    const isSuperAdmin = memberships.some((entry) =>
      entry.membershipRoles.some(
        ({ role }) =>
          role?.isGlobal === true ||
          (role?.companyId === entry.companyId &&
            role.rolePermissions.some(
              ({ permission }) =>
                permission.isActive && permission.code === 'system.admin',
            )),
      ),
    );
    const canImpersonate = memberships.some((entry) =>
      entry.membershipRoles.some(
        ({ role }) =>
          role?.companyId === entry.companyId &&
          role.rolePermissions.some(
            ({ permission }) =>
              permission.isActive && permission.code === 'system.impersonate',
          ),
      ),
    );
    if (!membership && !isSuperAdmin && !canImpersonate) return null;

    return {
      sub: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      companyId,
      membershipId: membership?.id ?? null,
      roles: membership
        ? roles.map(({ name }) => name)
        : ['Soporte Técnico (Admin)'],
      permissions: membership
        ? [...new Set(permissions)]
        : isSuperAdmin
          ? ['*']
          : [],
      isSuperAdmin,
    };
  }
}
