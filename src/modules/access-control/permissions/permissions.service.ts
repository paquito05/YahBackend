import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async create(dto: CreatePermissionDto): Promise<Permission> {
    const permission = this.permissionRepository.create(dto);
    return this.permissionRepository.save(permission);
  }

  async findAll(user?: any): Promise<Permission[]> {
    const isSuperAdmin = user?.permissions?.includes('system.admin') || user?.roles?.includes('SaaS Super Admin');

    const query = this.permissionRepository.createQueryBuilder('permission');

    if (!isSuperAdmin) {
      if (user?.companyId) {
        query
          .innerJoin('permission.menuPermissions', 'mp')
          .innerJoin('mp.menu', 'menu')
          .where('menu.companyId = :companyId', { companyId: user.companyId })
          .andWhere('menu.isActive = true')
          .distinct(true);
      } else {
        query
          .where('permission.code NOT LIKE :system', { system: 'system.%' })
          .andWhere('permission.code NOT LIKE :companies', { companies: 'companies.%' });
      }
    }

    query.orderBy('permission.id', 'ASC');
    return query.getMany();
  }

  async findOne(id: number): Promise<Permission> {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return permission;
  }

  async update(id: number, dto: UpdatePermissionDto): Promise<Permission> {
    const permission = await this.findOne(id);
    Object.assign(permission, dto);
    return this.permissionRepository.save(permission);
  }

  async remove(id: number): Promise<void> {
    const permission = await this.findOne(id);
    await this.permissionRepository.remove(permission);
  }
}
