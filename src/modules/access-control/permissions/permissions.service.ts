import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Permission } from './entities/permission.entity';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreatePermissionDto): Promise<Permission> {
    await this.assertCodeAvailable(dto.code);
    const permission = this.permissionRepository.create(dto);
    try {
      return await this.permissionRepository.save(permission);
    } catch (error: any) {
      if (error?.code === '23505') {
        throw new ConflictException(`El código de permiso '${dto.code}' ya existe`);
      }
      throw error;
    }
  }

  async findAll(user?: any): Promise<Permission[]> {
    const perms = user?.permissions ?? [];
    const roles = user?.roles ?? [];
    const isSuperAdmin =
      perms.includes('*') ||
      perms.includes('system.admin') ||
      user?.roles?.includes('SaaS Super Admin') ||
      roles.some((r: any) => String(r?.name ?? r).includes('Super Admin'));

    const query = this.permissionRepository.createQueryBuilder('permission');

    if (!isSuperAdmin) {
      // Catálogo global de permisos asignables: excluye solo los de super-admin
      // y los permisos desactivados (los inactivos solo los gestiona el Super Admin).
      query
        .where('permission.code NOT LIKE :system', { system: 'system.%' })
        .andWhere('permission.code NOT LIKE :companies', { companies: 'companies.%' })
        .andWhere('permission.is_active = :active', { active: true });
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
    if (dto.code && dto.code !== permission.code) {
      await this.assertCodeAvailable(dto.code);
    }
    Object.assign(permission, dto);
    try {
      return await this.permissionRepository.save(permission);
    } catch (error: any) {
      if (error?.code === '23505') {
        throw new ConflictException(`El código de permiso '${dto.code}' ya existe`);
      }
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    const permission = await this.findOne(id);

    const { rows } = await this.dataSource.query(
      `SELECT
         (SELECT COUNT(*) FROM menu_permissions WHERE permission_id = $1) AS menus,
         (SELECT COUNT(*) FROM role_permissions WHERE permission_id = $1) AS roles`,
      [id],
    );
    if (Number(rows[0]?.menus) > 0 || Number(rows[0]?.roles) > 0) {
      throw new ConflictException(
        `El permiso '${permission.code}' está en uso y no se puede eliminar`,
      );
    }

    await this.permissionRepository.remove(permission);
  }

  private async assertCodeAvailable(code: string): Promise<void> {
    const exists = await this.permissionRepository.findOne({ where: { code } });
    if (exists) {
      throw new ConflictException(`El código de permiso '${code}' ya existe`);
    }
  }
}
