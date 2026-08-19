import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(dto: CreateCategoryDto) {
    let slug = dto.slug;
    let counter = 1;
    let exists = await this.categoryRepository.findOne({
      where: { slug, company: { id: dto.companyId } },
    });
    while (exists) {
      slug = `${dto.slug}-${counter}`;
      exists = await this.categoryRepository.findOne({
        where: { slug, company: { id: dto.companyId } },
      });
      counter++;
    }

    const category = this.categoryRepository.create({
      ...dto,
      slug,
      company: { id: dto.companyId },
    });

    return await this.categoryRepository.save(category);
  }

  async findAll() {
    return await this.categoryRepository.find({
      relations: ['subcategories'],
    });
  }

  async findAllByCompany(idCompany: number) {
    return await this.categoryRepository.find({
      where: { company: { id: idCompany } },
      relations: ['subcategories', 'products'],
      order: {
        id: 'ASC',
      },
    });
  }

  async findOne(id: number) {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['subcategories', 'products'],
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    return category;
  }

  async update(id: number, dto: UpdateCategoryDto) {
    const category = await this.findOne(id);

    if (dto.slug && dto.slug !== category.slug) {
      const exists = await this.categoryRepository.findOne({
        where: { slug: dto.slug, company: { id: category.company?.id } },
      });

      if (exists) {
        throw new ConflictException('El slug ya está en uso');
      }
    }

    Object.assign(category, dto);
    return await this.categoryRepository.save(category);
  }

  async remove(id: number) {
    const category = await this.findOne(id);
    await this.categoryRepository.softRemove(category);
    return { message: 'Categoría eliminada correctamente' };
  }
}
