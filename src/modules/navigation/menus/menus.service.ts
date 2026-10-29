import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, DataSource } from 'typeorm';
import { Menu } from './entities/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { MenuPermission } from './entities/menu-permission.entity';
import { CreateMenuPermissionDto } from './dto/create-menu-permission.dto';
import { UpdateMenuPermissionDto } from './dto/update-menu-permission.dto';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu)
    private readonly repo: Repository<Menu>,
    @InjectRepository(MenuPermission)
    private readonly repoMenuPermission: Repository<MenuPermission>,
    private readonly dataSource: DataSource,
  ) {}

  create(dto: CreateMenuDto) {
    const menu = this.repo.create(dto);
    return this.repo.save(menu);
  }

  findAll(companyId?: number) {
    const where: any = { parentId: IsNull() };
    if (companyId) {
      where.companyId = companyId;
    }
    return this.repo.find({
      where,
      relations: ['children', 'menuPermissions', 'children.menuPermissions', 'menuPermissions.permission', 'children.menuPermissions.permission'],
      order: { order: 'ASC' },
    });
  }

  async findByCompany(companyId: number, user: any) {
    const menus = await this.repo.find({
      where: { companyId, parentId: IsNull() },
      relations: ['children', 'menuPermissions', 'children.menuPermissions', 'menuPermissions.permission', 'children.menuPermissions.permission'],
      order: { order: 'ASC' },
    });

    // Si es Super Admin impersonating (o tiene el wildcard), ve todo
    if (user.permissions && user.permissions.includes('*')) {
      return menus;
    }

    // Obtener permisos frescos de la base de datos para no depender del JWT estático
    let userPerms = [];
    if (user.id) {
      try {
        const freshPerms = await this.dataSource.query(`
          SELECT p.code 
          FROM permissions p
          JOIN role_permissions rp ON p.id = rp.permission_id
          JOIN membership_roles mr ON mr.role_id = rp.role_id
          JOIN memberships m ON m.id = mr.membership_id
          WHERE m.user_id = $1 AND m.company_id = $2
        `, [user.id, companyId]);
        userPerms = freshPerms.map((row) => row.code);
      } catch (e) {
        console.error('Error fetching fresh permissions for menu:', e);
      }
    }
    
    // Fallback al JWT si no se obtuvieron permisos frescos
    if (userPerms.length === 0) {
      userPerms = user.permissions || [];
    }

    // Función recursiva para filtrar menús y submenús
    const filterMenu = (menu: Menu): Menu | null => {
      // Si el menú completo está inactivo (apagado por el SuperAdmin), ocultarlo
      if (menu.isActive === false) {
        return null;
      }

      // Filtrar hijos primero
      if (menu.children && menu.children.length > 0) {
        menu.children = menu.children
          .map(filterMenu)
          .filter(Boolean) as Menu[];
      }

      // Si tiene permisos requeridos, verificar si el usuario tiene alguno
      if (menu.menuPermissions && menu.menuPermissions.length > 0) {
        const requiredPerms = menu.menuPermissions.map((mp) => mp.permission?.code).filter(Boolean);
        const hasAccess = requiredPerms.some((rp) => userPerms.includes(rp));
        
        // Si no tiene acceso y no tiene hijos permitidos, se oculta
        if (!hasAccess && (!menu.children || menu.children.length === 0)) {
          return null;
        }
      } else {
        // Si no tiene permisos propios requeridos, pero es un submenu (carpeta)
        // se oculta si no le quedó ningún hijo
        if (menu.type === 'submenu' && (!menu.children || menu.children.length === 0)) {
          return null;
        }
      }

      return menu;
    };

    return menus.map(filterMenu).filter(Boolean);
  }

  async findOne(id: number) {
    const menu = await this.repo.findOne({
      where: { id },
      relations: ['children'],
    });

    if (!menu) throw new NotFoundException('Menu not found');
    return menu;
  }

  async update(id: number, dto: UpdateMenuDto) {
    const menu = await this.findOne(id);
    Object.assign(menu, dto);
    const saved = await this.repo.save(menu);

    if (dto.isActive === true) {
      await this.assignMenuPermissionsToAdmin(menu.id, menu.companyId);
    }

    return saved;
  }

  async remove(id: number) {
    const menu = await this.findOne(id);
    await this.repo.remove(menu);
  }

  // ---- Menu Permissions ----
  async createMenuPermission(dto: CreateMenuPermissionDto) {
    // Un menú solo puede tener UNA regla de acceso: reemplazamos la existente.
    const existing = await this.repoMenuPermission.find({
      where: { menuId: dto.menuId },
    });

    for (const mp of existing) {
      if (mp.permissionId === dto.permissionId) {
        throw new ConflictException('Menu already has this permission');
      }
      await this.repoMenuPermission.remove(mp);
    }

    const mp = this.repoMenuPermission.create(dto);
    return this.repoMenuPermission.save(mp);
  }

  findAllMenuPermissions() {
    return this.repo.find({
      relations: ['menu'],
      order: { id: 'ASC' },
    });
  }

  findByMenuPermission(menuId: number) {
    return this.repoMenuPermission.find({
      where: { menuId },
    });
  }

  async findOneMenuPermission(id: number) {
    const mp = await this.repoMenuPermission.findOne({ where: { id } });
    if (!mp) throw new NotFoundException('MenuPermission not found');
    return mp;
  }

  async updateMenuPermission(id: number, dto: UpdateMenuPermissionDto) {
    const mp = await this.findOneMenuPermission(id);
    Object.assign(mp, dto);
    return this.repoMenuPermission.save(mp);
  }

  async removeMenuPermission(id: number) {
    const mp = await this.findOneMenuPermission(id);
    await this.repoMenuPermission.remove(mp);
  }

  // ---- Module Management (Super Admin) ----
  async findCompanyModules(companyId: number) {
    return this.repo.find({
      where: { companyId, parentId: IsNull() },
      relations: ['children'],
      order: { order: 'ASC' },
    });
  }

  async updateCompanyModules(companyId: number, modules: { id: number; isActive: boolean }[]) {
    for (const mod of modules) {
      const menu = await this.repo.findOne({ where: { id: mod.id, companyId } });
      if (menu) {
        if (mod.isActive === true) {
          await this.assignMenuPermissionsToAdmin(menu.id, companyId);
        }
        menu.isActive = mod.isActive;
        await this.repo.save(menu);
      }
    }
    return { success: true, message: 'Módulos actualizados correctamente' };
  }

  private async assignMenuPermissionsToAdmin(menuId: number, companyId: number) {
    try {
      const menuPerms = await this.repoMenuPermission.find({ where: { menuId } });
      if (menuPerms.length === 0) return;

      const adminRole = await this.dataSource.query(`
        SELECT id FROM roles WHERE company_id = $1 AND name = 'Tenant Admin' LIMIT 1
      `, [companyId]);

      if (!adminRole || adminRole.length === 0) return;
      const roleId = adminRole[0].id;

      for (const mp of menuPerms) {
        const existing = await this.dataSource.query(`
          SELECT id FROM role_permissions WHERE role_id = $1 AND permission_id = $2
        `, [roleId, mp.permissionId]);

        if (existing.length === 0) {
          await this.dataSource.query(`
            INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)
          `, [roleId, mp.permissionId]);
        }
      }
    } catch (e) {
      console.error('Error assigning permissions to admin', e);
    }
  }
}
