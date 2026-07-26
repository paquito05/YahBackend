import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Carta } from './entities/carta.entity';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Carta)
    private readonly cartaRepository: Repository<Carta>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async create(createMenuDto: any) {
    const carta = new Carta();
    Object.assign(carta, createMenuDto);
    if (createMenuDto.companyId) {
      carta.company = { id: createMenuDto.companyId } as any;
    }
    return await this.cartaRepository.save(carta);
  }

  async findAllByCompany(companyId: number) {
    return await this.cartaRepository.find({
      where: { company: { id: companyId } },
      relations: ['products'],
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const carta = await this.cartaRepository.findOne({
      where: { id },
      relations: ['products', 'products.category', 'products.images'],
    });
    if (!carta) {
      throw new NotFoundException(`Carta with ID ${id} not found`);
    }
    return carta;
  }

  async update(id: number, updateMenuDto: any) {
    const carta = await this.findOne(id);
    this.cartaRepository.merge(carta, updateMenuDto);
    return await this.cartaRepository.save(carta);
  }

  async remove(id: number) {
    const carta = await this.findOne(id);
    return await this.cartaRepository.remove(carta);
  }

  async addProductToMenu(menuId: number, productId: number) {
    const carta = await this.cartaRepository.findOne({
      where: { id: menuId },
      relations: ['products'],
    });
    if (!carta) throw new NotFoundException('Carta not found');

    const product = await this.productRepository.findOne({
      where: { id: productId },
    });
    if (!product) throw new NotFoundException('Product not found');

    const productExists = carta.products.some((p) => p.id === product.id);
    if (!productExists) {
      carta.products.push(product);
      await this.cartaRepository.save(carta);
    }
    return carta;
  }

  async removeProductFromMenu(menuId: number, productId: number) {
    const carta = await this.cartaRepository.findOne({
      where: { id: menuId },
      relations: ['products'],
    });
    if (!carta) throw new NotFoundException('Carta not found');

    carta.products = carta.products.filter((p) => p.id !== Number(productId));
    await this.cartaRepository.save(carta);
    return carta;
  }
}
