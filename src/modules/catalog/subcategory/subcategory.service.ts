import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subcategory } from './entities/subcategory.entity';
import { CreateSubcategoryDto } from './dto/create-subcategory.dto';
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto';
import { Category } from '../category/entities/category.entity';

@Injectable()
export class SubcategoryService {
  constructor(
    @InjectRepository(Subcategory)
    private readonly subcategoryRepository: Repository<Subcategory>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(dto: CreateSubcategoryDto) {
    const category = await this.categoryRepository.findOne({
      where: { id: dto.categoryId },
    });
    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    let slug = dto.slug;
    let counter = 1;
    let existing = await this.subcategoryRepository.findOne({
      where: { slug, category: { id: dto.categoryId } },
    });
    while (existing) {
      slug = `${dto.slug}-${counter}`;
      existing = await this.subcategoryRepository.findOne({
        where: { slug, category: { id: dto.categoryId } },
      });
      counter++;
    }

    const subcategory = this.subcategoryRepository.create({
      ...dto,
      slug,
      category,
    });
    return await this.subcategoryRepository.save(subcategory);
  }

  async findAll() {
    return await this.subcategoryRepository.find({
      relations: ['category'],
    });
  }

  async findOne(id: number) {
    const subcategory = await this.subcategoryRepository.findOne({
      where: { id },
      relations: ['category'],
    });
    if (!subcategory) {
      throw new NotFoundException('Subcategoría no encontrada');
    }
    return subcategory;
  }

  async update(id: number, dto: UpdateSubcategoryDto) {
    const subcategory = await this.findOne(id);

    if (dto.slug && dto.slug !== subcategory.slug) {
      const existing = await this.subcategoryRepository.findOne({
        where: { slug: dto.slug, category: { id: subcategory.category?.id } },
      });
      if (existing) {
        throw new ConflictException('Slug ya está en uso');
      }
    }

    let category = subcategory.category;
    if (dto.categoryId) {
      category = await this.categoryRepository.findOne({
        where: { id: dto.categoryId },
      });
      if (!category) {
        throw new NotFoundException('Categoría no encontrada');
      }
    }

    Object.assign(subcategory, { ...dto, category });
    return await this.subcategoryRepository.save(subcategory);
  }

  async remove(id: number) {
    const subcategory = await this.findOne(id);
    await this.subcategoryRepository.softRemove(subcategory);
    return { message: 'Subcategoría eliminada correctamente' };
  }
}
