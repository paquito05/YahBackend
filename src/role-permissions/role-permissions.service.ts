import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RolePermission } from './entities/role-permission.entity';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { UpdateRolePermissionDto } from './dto/update-role-permission.dto';

@Injectable()
export class RolePermissionsService {
  constructor(
    @InjectRepository(RolePermission)
    private readonly repo: Repository<RolePermission>,
  ) {}

  async create(dto: CreateRolePermissionDto) {
    const rolePermission = this.repo.create({
      roleId: dto.roleId,
      permissionId: dto.permissionId,
    });

    return this.repo.save(rolePermission);
  }

  async findAll() {
    return this.repo.find({
      relations: ['role'],
      order: { id: 'ASC' },
    });
  }

  async findByRole(roleId: number) {
    return this.repo.find({
      where: { roleId },
    });
  }

  async findOne(id: number) {
    const rp = await this.repo.findOne({ where: { id } });
    if (!rp) throw new NotFoundException('RolePermission not found');
    return rp;
  }

  async update(id: number, dto: UpdateRolePermissionDto) {
    const rp = await this.findOne(id);
    Object.assign(rp, dto);
    return this.repo.save(rp);
  }

  async remove(id: number) {
    const rp = await this.findOne(id);
    await this.repo.remove(rp);
  }
}
