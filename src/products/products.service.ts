import {  Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity'
import { CreateProducts } from './dto/create-products.dto'
import { updateProducts } from './dto/update-products.dto';

@Injectable()
export class ProductsService {

    constructor(
        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>
    ) { }

    findAll() {
        return this.productRepo.find();
    }

    async create(dto: CreateProducts) {
        try{
            const product = this.productRepo.create(dto);
            return this.productRepo.save(product);
        }catch(error){
            console.log(`Ocurrio un error ${error}`)
        }
    }

    async findByOne(id: number) {
        const products = this.productRepo.findOne({ where: { id } });
        if (!products) throw new NotFoundException('No se encontro el producto');
        return products;
    }

    async update(id: number, dto: updateProducts) {

        const product = await this.findByOne(id)
        Object.assign(product, dto)
       return this.productRepo.save(product)
        
    }

    async remove(id:number){
       const product = await this.findByOne(id)
       if(!product) throw new NotFoundException('No se encontro el producto')
       return this.productRepo.remove(product)
    }

}
