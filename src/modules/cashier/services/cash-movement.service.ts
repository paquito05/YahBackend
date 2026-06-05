import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CashMovement } from '../entities/cash-movement.entity';
import { CreateCashMovementDto } from '../dto/create-cash-movement.dto';
import { UpdateCashMovementDto } from '../dto/update-cash-movement.dto';

@Injectable()
export class CashMovementService {
  constructor(
    @InjectRepository(CashMovement)
    private readonly cashMovementRepo: Repository<CashMovement>,
  ) {}

  async create(dto: CreateCashMovementDto) {
    const movement = this.cashMovementRepo.create(dto);
    return this.cashMovementRepo.save(movement);
  }

  findAll() {
    return this.cashMovementRepo.find({ relations: ['cash'] });
  }

  findByCash(cashId: number) {
    return this.cashMovementRepo.find({
      where: { cash: { id: cashId } },
      relations: ['cash'],
    });
  }

  async findOne(id: number) {
    const movement = await this.cashMovementRepo.findOne({
      where: { id },
      relations: ['cash'],
    });
    if (!movement)
      throw new NotFoundException(`Movimiento con id ${id} no encontrado`);
    return movement;
  }

  async update(id: number, dto: UpdateCashMovementDto) {
    const movement = await this.findOne(id);
    Object.assign(movement, dto);
    return this.cashMovementRepo.save(movement);
  }

  async remove(id: number) {
    const movement = await this.findOne(id);
    return this.cashMovementRepo.remove(movement);
  }
}
