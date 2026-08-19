import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-products.dto';
import { updateProducts } from './dto/update-products.dto';
import { Category } from 'src/modules/catalog/category/entities/category.entity';
import { Company } from 'src/modules/tenant/companies/entities/company.entity';
import { ProductVariant } from './entities/product-variant.entity';
import { ProductImage } from './entities/product-image.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(ProductVariant)
    private readonly variantRepository: Repository<ProductVariant>,
    @InjectRepository(ProductImage)
    private readonly imageRepository: Repository<ProductImage>,
  ) {}

  findAll() {
    return this.productRepository.find({
      relations: ['variants', 'images', 'category', 'company'],
    });
  }

  findAllByCompany(companyId: number) {
    return this.productRepository.find({
      where: { company: { id: companyId } },
      relations: ['variants', 'images', 'category'],
    });
  }

  async create(createProductDto: CreateProductDto) {
    const { categoryId, companyId, variants, images, ...productData } =
      createProductDto;

    // Validar categoría
    const category = await this.categoryRepository.findOneBy({
      id: categoryId,
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    // Validar empresa
    const company = await this.companyRepository.findOneBy({
      id: companyId,
    });

    if (!company) {
      throw new NotFoundException('Empresa no encontrada');
    }

    // Garantizar slug único dentro de la empresa
    let slug = productData.slug;
    let existingProduct = await this.productRepository.findOneBy({ slug, company: { id: companyId } });
    let counter = 1;
    while (existingProduct) {
      slug = `${productData.slug}-${counter}`;
      existingProduct = await this.productRepository.findOneBy({ slug, company: { id: companyId } });
      counter++;
    }
    productData.slug = slug;

    // Crear producto base
    const product = this.productRepository.create({
      ...productData,
      category,
      company,
    });

    // Guardar primero para obtener ID
    await this.productRepository.save(product);

    // Crear variantes (si existen)
    if (variants?.length) {
      const variantEntities = variants.map((variant) =>
        this.variantRepository.create({
          ...variant,
          product,
        }),
      );

      await this.variantRepository.save(variantEntities);
    }

    // Crear imágenes
    if (images?.length) {
      const imageEntities = images.map((image) =>
        this.imageRepository.create({
          ...image,
          product,
        }),
      );

      await this.imageRepository.save(imageEntities);
    }

    return await this.productRepository.findOne({
      where: { id: product.id },
      relations: ['variants', 'images', 'category', 'company'],
    });
  }

  async findByOne(id: number) {
    const products = await this.productRepository.findOne({
      where: { id: id },
      relations: ['variants', 'images', 'category', 'company'],
    });

    if (!products) throw new NotFoundException('No se encontro el producto');
    return products;
  }

  async update(id: number, dto: updateProducts) {
    const product = await this.findByOne(id);

    const { categoryId, companyId, variants, images, ...productData } = dto;

    if (categoryId) {
      const category = await this.categoryRepository.findOneBy({ id: categoryId });
      if (!category) throw new NotFoundException('Categoría no encontrada');
      product.category = category;
    }

    if (companyId) {
      const company = await this.companyRepository.findOneBy({ id: companyId });
      if (!company) throw new NotFoundException('Empresa no encontrada');
      product.company = company;
    }

    if (productData.slug && productData.slug !== product.slug) {
      const targetCompanyId = companyId || product.company?.id;
      const exists = await this.productRepository.findOneBy({
        slug: productData.slug,
        company: { id: targetCompanyId },
      });
      if (exists) {
        throw new ConflictException('El slug ya está en uso para esta empresa');
      }
    }

    Object.assign(product, productData);

    await this.productRepository.save(product);

    if (variants !== undefined) {
      await this.variantRepository.delete({ product: { id: product.id } });
      if (variants.length > 0) {
        const variantEntities = variants.map(variant =>
          this.variantRepository.create({ ...variant, product })
        );
        await this.variantRepository.save(variantEntities);
      }
    }

    if (images !== undefined) {
      await this.imageRepository.delete({ product: { id: product.id } });
      if (images.length > 0) {
        const imageEntities = images.map(image =>
          this.imageRepository.create({ ...image, product })
        );
        await this.imageRepository.save(imageEntities);
      }
    }

    return this.findByOne(id);
  }

  async remove(id: number) {
    const product = await this.findByOne(id);
    if (!product) throw new NotFoundException('No se encontro el producto');
    return this.productRepository.remove(product);
  }

  async findProductsByCategoryId(idCategory: number) {
    return this.productRepository.find({
      where: { category: { id: idCategory } },
      relations: ['variants', 'images'],
      order: { name: 'ASC' },
    });
  }
}
