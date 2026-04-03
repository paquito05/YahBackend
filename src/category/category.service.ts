import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  //  CREATE
  async create(dto: CreateCategoryDto) {
    const { name, slug, parentId } = dto;

    const exists = await this.categoryRepository.findOne({
      where: { slug },
    });

    if (exists) {
      throw new ConflictException('El slug ya existe');
    }

    let parent: Category = null;

    if (parentId) {
      parent = await this.categoryRepository.findOne({
        where: { id: parentId },
      });

      if (!parent) {
        throw new NotFoundException('Categoría padre no encontrada');
      }
    }

    const category = this.categoryRepository.create({
      name,
      slug,
      parent,
    });

    return await this.categoryRepository.save(category);
  }

  //  FIND ALL (estructura tipo árbol)
  async findAll() {
    return await this.categoryRepository.find({
      relations: ['children'],
      where: {
        parent: IsNull(), // solo categorías raíz
      },
    });
  }

  // FIND ONE
  async findOne(id: number) {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['children', 'parent'],
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    return category;
  }

  //  UPDATE
  async update(id: number, dto: UpdateCategoryDto) {
    const category = await this.findOne(id);

    if (dto.slug) {
      const exists = await this.categoryRepository.findOne({
        where: { slug: dto.slug },
      });

      if (exists && exists.id !== id) {
        throw new ConflictException('El slug ya está en uso');
      }
    }

    let parent: Category = category.parent;

    if (dto.parentId) {
      if (dto.parentId === id) {
        throw new ConflictException(
          'Una categoría no puede ser su propia padre',
        );
      }

      parent = await this.categoryRepository.findOne({
        where: { id: dto.parentId },
      });

      if (!parent) {
        throw new NotFoundException('Categoría padre no encontrada');
      }
    }

    Object.assign(category, {
      ...dto,
      parent,
    });

    return await this.categoryRepository.save(category);
  }

  // DELETE
  async remove(id: number) {
    const category = await this.findOne(id);

    // Validar si tiene subcategorías
    const hasChildren = await this.categoryRepository.count({
      where: { parent: { id } },
    });

    if (hasChildren > 0) {
      throw new ConflictException(
        'No se puede eliminar una categoría con subcategorías',
      );
    }

    await this.categoryRepository.remove(category);

    return { message: 'Categoría eliminada correctamente' };
  }
}
