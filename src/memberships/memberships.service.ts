import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Membership } from './entities/membership.entity';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { UpdateMembershipDto } from './dto/update-membership.dto';

@Injectable()
export class MembershipsService {
  constructor(
    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
  ) {}

  async create(dto: CreateMembershipDto) {
    const exists = await this.membershipRepo.findOne({
      where: {
        userId: dto.userId,
        companyId: dto.companyId,
      },
    });

    if (exists) {
      throw new ConflictException('El usuario ya pertenece a esta empresa');
    }

    const membership = this.membershipRepo.create(dto);
    return this.membershipRepo.save(membership);
  }

  findAll() {
    return this.membershipRepo.find({
      relations: ['user', 'company'],
    });
  }

  async findOne(id: number) {
    const membership = await this.membershipRepo.findOne({
      where: { id },
      relations: ['user', 'company'],
    });

    if (!membership) {
      throw new NotFoundException('Membership no encontrado');
    }

    return membership;
  }

  async update(id: number, dto: UpdateMembershipDto) {
    const membership = await this.findOne(id);
    Object.assign(membership, dto);
    return this.membershipRepo.save(membership);
  }

  async remove(id: number) {
    const membership = await this.findOne(id);
    await this.membershipRepo.remove(membership);
    return { message: 'Membership eliminado' };
  }
}
