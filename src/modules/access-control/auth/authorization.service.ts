import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/modules/access-control/users/entities/user.entity';

@Injectable()
export class AuthorizationService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async hasPermission(
    userId: string,
    resource: string,
    action: string,
  ): Promise<boolean> {
    const user = await this.usersRepo.findOne({
      where: { id: Number(userId) },
      relations: [
        'memberships',
        'memberships.membershipRoles',
        'memberships.membershipRoles.role',
        'memberships.membershipRoles.role.rolePermissions',
        'memberships.membershipRoles.role.rolePermissions.permission',
      ],
    });

    if (!user) return false;

    const requiredCode = `${resource}.${action}`;

    return user.memberships.some((membership) =>
      membership.membershipRoles.some((mr) =>
        mr.role.rolePermissions.some(
          (rp) => rp.permission.code === requiredCode,
        ),
      ),
    );
  }
}
