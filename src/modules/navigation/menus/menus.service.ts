import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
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

    const userPerms = user.permissions || [];

    // Función recursiva para filtrar menús y submenús
    const filterMenu = (menu: Menu): Menu | null => {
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
    return this.repo.save(menu);
  }

  async remove(id: number) {
    const menu = await this.findOne(id);
    await this.repo.remove(menu);
  }

  // ---- Menu Permissions ----
  async createMenuPermission(dto: CreateMenuPermissionDto) {
    const exists = await this.repoMenuPermission.findOne({
      where: {
        menuId: dto.menuId,
        permissionId: dto.permissionId,
      },
    });

    if (exists) {
      throw new ConflictException('Menu already has this permission');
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
}
