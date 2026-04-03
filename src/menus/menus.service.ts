import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu } from './entities/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu)
    private readonly repo: Repository<Menu>,
  ) {}

  create(dto: CreateMenuDto) {
    const menu = this.repo.create(dto);
    return this.repo.save(menu);
  }

  findAll() {
    return this.repo.find({
      // relations: ['children'],
      order: { order: 'ASC' },
    });
  }

  findByCompany(companyId: number) {
    return this.repo.find({
      where: { companyId, parentId: null },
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
}
