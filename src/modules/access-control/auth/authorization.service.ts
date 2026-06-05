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
      // where: { id: userId },
      relations: ['roles', 'roles.permissions'],
    });

    if (!user) return false;

    // return user.roles.some((role) =>
    //   role.permissions.some(
    //     (p) => p.resource === resource && p.action === action,
    //   ),
    // );
  }
}
