import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuPermission } from './entities/menu-permission.entity';
import { CreateMenuPermissionDto } from './dto/create-menu-permission.dto';
import { UpdateMenuPermissionDto } from './dto/update-menu-permission.dto';

@Injectable()
export class MenuPermissionsService {
  constructor(
    @InjectRepository(MenuPermission)
    private readonly repo: Repository<MenuPermission>,
  ) {}

  async create(dto: CreateMenuPermissionDto) {
    const exists = await this.repo.findOne({
      where: {
        menuId: dto.menuId,
        permissionId: dto.permissionId,
      },
    });

    if (exists) {
      throw new ConflictException('Menu already has this permission');
    }

    const mp = this.repo.create(dto);
    return this.repo.save(mp);
  }

  findAll() {
    return this.repo.find({
      relations: ['menu'],
      order: { id: 'ASC' },
    });
  }

  findByMenu(menuId: number) {
    return this.repo.find({
      where: { menuId },
    });
  }

  async findOne(id: number) {
    const mp = await this.repo.findOne({ where: { id } });
    if (!mp) throw new NotFoundException('MenuPermission not found');
    return mp;
  }

  async update(id: number, dto: UpdateMenuPermissionDto) {
    const mp = await this.findOne(id);
    Object.assign(mp, dto);
    return this.repo.save(mp);
  }

  async remove(id: number) {
    const mp = await this.findOne(id);
    await this.repo.remove(mp);
  }
}
