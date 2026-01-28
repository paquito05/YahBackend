import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MembershipRole } from './entities/membership-role.entity';
import { CreateMembershipRoleDto } from './dto/create-membership-role.dto';
import { UpdateMembershipRoleDto } from './dto/update-membership-role.dto';

@Injectable()
export class MembershipRolesService {
  constructor(
    @InjectRepository(MembershipRole)
    private readonly repo: Repository<MembershipRole>,
  ) {}

  async create(dto: CreateMembershipRoleDto) {
    const membershipRole = this.repo.create({
      membershipId: dto.membershipId,
      roleId: dto.roleId,
    });

    return this.repo.save(membershipRole);
  }

  async findAll() {
    return this.repo.find({
      relations: ['membership'],
      order: { id: 'ASC' },
    });
  }

  async findByMembership(membershipId: number) {
    return this.repo.find({
      where: { membershipId },
    });
  }

  async findOne(id: number) {
    const mr = await this.repo.findOne({ where: { id } });
    if (!mr) throw new NotFoundException('MembershipRole not found');
    return mr;
  }

  async update(id: number, dto: UpdateMembershipRoleDto) {
    const mr = await this.findOne(id);
    Object.assign(mr, dto);
    return this.repo.save(mr);
  }

  async remove(id: number) {
    const mr = await this.findOne(id);
    await this.repo.remove(mr);
  }
}
