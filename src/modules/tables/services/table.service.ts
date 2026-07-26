import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTableDto } from '../dto/create-table.dto';
import { updateTable } from '../dto/update-table.dto';
import { Table } from '../entities/table.entity';

@Injectable()
export class TablesService {
  constructor(
    @InjectRepository(Table)
    private readonly tableRepository: Repository<Table>,
  ) {}

  findAll() {
    return this.tableRepository.find({ order: { number: 'ASC' } });
  }

  findAllByCompany(id: number) {
    return this.tableRepository
      .createQueryBuilder('table')
      .leftJoinAndSelect('table.orders', 'orders', 'orders.state = :state', {
        state: 'ABIERTO',
      })
      .leftJoinAndSelect('orders.orderDetails', 'orderDetails')
      .leftJoinAndSelect('orderDetails.product', 'product')
      .leftJoin('table.company', 'company')
      .where('company.id = :id', { id })
      .orderBy('table.number', 'ASC')
      .getMany();
  }

  async create(createProductDto: CreateTableDto) {
    try {
      const { companyId, ...rest } = createProductDto;
      const table = this.tableRepository.create({
        ...rest,
        company: { id: companyId },
      });
      return await this.tableRepository.save(table);
    } catch (error) {
      console.error('Error creating table:', error);
      throw new InternalServerErrorException(error.message || 'Error creating table');
    }
  }

  async findByOne(id: number) {
    const products = await this.tableRepository.findOne({
      where: { id },
    });

    if (!products) throw new NotFoundException('No se encontro el producto');
    return products;
  }

  async update(id: number, dto: updateTable) {
    const product = await this.findByOne(id);
    Object.assign(product, dto);
    return this.tableRepository.save(product);
  }

  async remove(id: number) {
    const product = await this.findByOne(id);
    if (!product) throw new NotFoundException('No se encontro el producto');
    return this.tableRepository.remove(product);
  }
}
