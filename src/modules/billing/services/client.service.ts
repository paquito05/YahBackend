import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Client } from '../entities/client.entity';
import { CreateClientDto } from '../dto/create-client.dto';
import { UpdateClientDto } from '../dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
  ) {}

  async create(dto: CreateClientDto) {
    const client = this.clientRepo.create(dto);
    return this.clientRepo.save(client);
  }

  findAll() {
    return this.clientRepo.find();
  }

  async findOne(id: number) {
    const user = await this.clientRepo.findOne({
      where: { id },
    });
    if (!user) throw new NotFoundException('Client not found');
    return user;
  }

  async update(id: number, dto: UpdateClientDto) {
    const user = await this.findOne(id);
    Object.assign(user, dto);
    return this.clientRepo.save(user);
  }

  async remove(id: number) {
    const client = await this.findOne(id);
    return this.clientRepo.remove(client);
  }
}
