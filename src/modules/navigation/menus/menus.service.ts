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

  findAll() {
    return this.repo.find({
      where: { parentId: IsNull() },
      relations: ['children'],
      order: { order: 'ASC' },
    });
  }

  findByCompany(companyId: number) {
    return this.repo.find({
      where: { companyId, parentId: IsNull() },
      relations: ['children'],
      order: { order: 'ASC' },
    });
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
