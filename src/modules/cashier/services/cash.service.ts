import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cash } from '../entities/cash.entity';
import { CreateCashDto } from '../dto/create-cash.dto';
import { UpdateCashDto } from '../dto/update-cash.dto';

@Injectable()
export class CashService {
  constructor(
    @InjectRepository(Cash)
    private readonly cashRepo: Repository<Cash>,
  ) {}

  async create(dto: CreateCashDto) {
    const cash = this.cashRepo.create(dto);
    return this.cashRepo.save(cash);
  }

  findAll() {
    return this.cashRepo.find({ relations: ['user', 'cashMovements'] });
  }

  async findOne(id: number) {
    const cash = await this.cashRepo.findOne({
      where: { id },
      relations: ['user', 'cashMovements'],
    });
    if (!cash) throw new NotFoundException(`Caja con id ${id} no encontrada`);
    return cash;
  }

  async update(id: number, dto: UpdateCashDto) {
    const cash = await this.findOne(id);
    Object.assign(cash, dto);
    return this.cashRepo.save(cash);
  }

  async closeCash(id: number, montoCierre: number) {
    const cash = await this.findOne(id);
    cash.fechaCierre = new Date();
    cash.montoCierre = montoCierre;
    return this.cashRepo.save(cash);
  }

  async remove(id: number) {
    const cash = await this.findOne(id);
    return this.cashRepo.remove(cash);
  }
}
