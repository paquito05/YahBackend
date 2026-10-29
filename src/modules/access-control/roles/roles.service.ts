import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RolePermission } from './entities/role-permission.entity';
import { UpdateRolePermissionDto } from './dto/update-role-permission.dto';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { CreateMembershipRoleDto } from './dto/create-membership-role.dto';
import { MembershipRole } from './entities/membership-role.entity';
import { UpdateMembershipRoleDto } from './dto/update-membership-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
    @InjectRepository(MembershipRole)
    private readonly membershipRoleRepository: Repository<MembershipRole>,
  ) {}

  async create(dto: CreateRoleDto): Promise<Role> {
    const role = this.roleRepository.create(dto);
    return this.roleRepository.save(role);
  }

  async findAll(companyId: number): Promise<Role[]> {
    return this.roleRepository.find({
      where: { companyId },
      order: { id: 'ASC' },
    });
  }

  async findAllGlobal(): Promise<Role[]> {
    return this.roleRepository.find({
      relations: [
        'company',
        'rolePermissions',
        'membershipRoles',
      ],
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Role> {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async update(id: number, dto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);
    Object.assign(role, dto);
    return this.roleRepository.save(role);
  }

  async remove(id: number): Promise<void> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['rolePermissions', 'membershipRoles'],
    });

    if (!role) throw new NotFoundException('Role not found');

    if (role.isSystem) {
      throw new BadRequestException('No se puede eliminar un rol del sistema');
    }

    if (role.membershipRoles?.length) {
      throw new BadRequestException(
        `No se puede eliminar: el rol está asignado a ${role.membershipRoles.length} usuario(s). Reasígnalo antes de eliminarlo.`,
      );
    }

    // Eliminar primero los vínculos de permisos para no violar la FK
    if (role.rolePermissions?.length) {
      await this.rolePermissionRepository.remove(role.rolePermissions);
    }

    await this.roleRepository.remove(role);
  }

  // ----------------- ROLE PERMISSIONS -----------------

  async createRolePermission(dto: CreateRolePermissionDto) {
    const rolePermission = this.rolePermissionRepository.create({
      roleId: dto.roleId,
      permissionId: dto.permissionId,
    });

    return this.rolePermissionRepository.save(rolePermission);
  }

  async findAllRolePermission() {
    return this.rolePermissionRepository.find({
      relations: ['role'],
      order: { id: 'ASC' },
    });
  }

  async findByRolePermission(roleId: number) {
    return this.rolePermissionRepository.find({
      where: { roleId },
    });
  }

  async findOneRolePermission(id: number) {
    const rp = await this.rolePermissionRepository.findOne({ where: { id } });
    if (!rp) throw new NotFoundException('RolePermission not found');
    return rp;
  }

  async updateRolePermission(id: number, dto: UpdateRolePermissionDto) {
    const rp = await this.findOneRolePermission(id);
    Object.assign(rp, dto);
    return this.rolePermissionRepository.save(rp);
  }

  async removeRolePermission(id: number) {
    const rp = await this.findOneRolePermission(id);
    await this.rolePermissionRepository.remove(rp);
  }

  //-------MEMBERSHIP ROLES-------

  async createMembershipRole(dto: CreateMembershipRoleDto) {
    const membershipRole = this.membershipRoleRepository.create({
      membershipId: dto.membershipId,
      roleId: dto.roleId,
    });

    return this.membershipRoleRepository.save(membershipRole);
  }

  async findAllMembershipRole() {
    return this.membershipRoleRepository.find({
      relations: ['membership'],
      order: { id: 'ASC' },
    });
  }

  async findByMembershipRole(membershipId: number) {
    return this.membershipRoleRepository.find({
      where: { membershipId },
    });
  }

  async findOneMembershipRole(id: number) {
    const mr = await this.membershipRoleRepository.findOne({ where: { id } });
    if (!mr) throw new NotFoundException('MembershipRole not found');
    return mr;
  }

  async updateMembershipRole(id: number, dto: UpdateMembershipRoleDto) {
    const mr = await this.findOneMembershipRole(id);
    Object.assign(mr, dto);
    return this.membershipRoleRepository.save(mr);
  }

  async removeMembershipRole(id: number) {
    const mr = await this.findOneMembershipRole(id);
    await this.membershipRoleRepository.remove(mr);
  }
}
