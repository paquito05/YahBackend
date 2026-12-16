import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkspaceUser } from '../auth/authorization.service';
import { Permission } from '../permissions/entities/permission.entity';
import { Membership } from '../../tenant/companies/entities/membership.entity';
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

  private assertCompany(companyId: number, actor?: WorkspaceUser) {
    if (actor && !actor.isSuperAdmin && actor.companyId !== companyId) {
      throw new ForbiddenException('La operación pertenece a otra empresa');
    }
  }

  private async findMembership(id: number, actor?: WorkspaceUser) {
    const membership = await this.membershipRoleRepository.manager.findOneBy(
      Membership,
      { id },
    );
    if (!membership) throw new NotFoundException('Membership not found');
    this.assertCompany(membership.companyId, actor);
    return membership;
  }

  async assertCanDelegateRole(
    id: number,
    actor?: WorkspaceUser,
  ): Promise<Role> {
    const role = await this.findOne(id, actor);
    if (
      actor &&
      !actor.isSuperAdmin &&
      role.rolePermissions.some(
        ({ permission }) =>
          permission.code.startsWith('system.') ||
          !actor.permissions.includes(permission.code),
      )
    ) {
      throw new ForbiddenException(
        'El rol contiene permisos que no puedes delegar',
      );
    }
    return role;
  }

  private async assertCanDelegatePermission(id: number, actor?: WorkspaceUser) {
    if (!actor || actor.isSuperAdmin) return;
    const permission = await this.rolePermissionRepository.manager.findOneBy(
      Permission,
      { id },
    );
    if (
      !permission?.isActive ||
      permission.code.startsWith('system.') ||
      !actor.permissions.includes(permission.code)
    ) {
      throw new ForbiddenException('El permiso no puede delegarse');
    }
  }

  private async assertCanAssignMembershipRole(
    membershipId: number,
    roleId: number,
    actor?: WorkspaceUser,
  ) {
    const membership = await this.findMembership(membershipId, actor);
    const role = await this.assertCanDelegateRole(roleId, actor);
    if (!role.isGlobal && role.companyId !== membership.companyId) {
      throw new ForbiddenException(
        'El rol y la membresía deben pertenecer a la misma empresa',
      );
    }
  }

  async create(dto: CreateRoleDto, actor?: WorkspaceUser): Promise<Role> {
    this.assertCompany(dto.companyId, actor);
    const role = this.roleRepository.create(dto);
    return this.roleRepository.save(role);
  }

  async findAll(companyId: number, actor?: WorkspaceUser): Promise<Role[]> {
    this.assertCompany(companyId, actor);
    return this.roleRepository.find({
      where:
        actor && !actor.isSuperAdmin
          ? { companyId, isGlobal: false }
          : { companyId },
      order: { id: 'ASC' },
    });
  }

  async findAllGlobal(): Promise<Role[]> {
    return this.roleRepository.find({
      relations: ['company', 'rolePermissions', 'membershipRoles'],
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number, actor?: WorkspaceUser): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['rolePermissions', 'rolePermissions.permission'],
    });
    if (!role) throw new NotFoundException('Role not found');
    this.assertCompany(role.companyId, actor);
    if (role.isGlobal && actor && !actor.isSuperAdmin) {
      throw new ForbiddenException('El rol es de administración de plataforma');
    }
    return role;
  }

  async update(
    id: number,
    dto: UpdateRoleDto,
    actor?: WorkspaceUser,
  ): Promise<Role> {
    const role = await this.assertCanDelegateRole(id, actor);
    Object.assign(role, dto);
    return this.roleRepository.save(role);
  }

  async remove(id: number, actor?: WorkspaceUser): Promise<void> {
    await this.assertCanDelegateRole(id, actor);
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

  async createRolePermission(
    dto: CreateRolePermissionDto,
    actor?: WorkspaceUser,
  ) {
    await this.assertCanDelegateRole(dto.roleId, actor);
    await this.assertCanDelegatePermission(dto.permissionId, actor);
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

  async findByRolePermission(roleId: number, actor?: WorkspaceUser) {
    await this.findOne(roleId, actor);
    return this.rolePermissionRepository.find({
      where: { roleId },
    });
  }

  async findOneRolePermission(id: number, actor?: WorkspaceUser) {
    const rp = await this.rolePermissionRepository.findOne({ where: { id } });
    if (!rp) throw new NotFoundException('RolePermission not found');
    await this.findOne(rp.roleId, actor);
    return rp;
  }

  async updateRolePermission(
    id: number,
    dto: UpdateRolePermissionDto,
    actor?: WorkspaceUser,
  ) {
    const rp = await this.findOneRolePermission(id, actor);
    await this.assertCanDelegateRole(rp.roleId, actor);
    if (dto.roleId !== undefined)
      await this.assertCanDelegateRole(dto.roleId, actor);
    await this.assertCanDelegatePermission(
      dto.permissionId ?? rp.permissionId,
      actor,
    );
    Object.assign(rp, dto);
    return this.rolePermissionRepository.save(rp);
  }

  async removeRolePermission(id: number, actor?: WorkspaceUser) {
    const rp = await this.findOneRolePermission(id, actor);
    await this.assertCanDelegateRole(rp.roleId, actor);
    await this.rolePermissionRepository.remove(rp);
  }

  //-------MEMBERSHIP ROLES-------

  async createMembershipRole(
    dto: CreateMembershipRoleDto,
    actor?: WorkspaceUser,
  ) {
    await this.assertCanAssignMembershipRole(
      dto.membershipId,
      dto.roleId,
      actor,
    );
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

  async findByMembershipRole(membershipId: number, actor?: WorkspaceUser) {
    await this.findMembership(membershipId, actor);
    return this.membershipRoleRepository.find({
      where: { membershipId },
    });
  }

  async findOneMembershipRole(id: number, actor?: WorkspaceUser) {
    const mr = await this.membershipRoleRepository.findOne({ where: { id } });
    if (!mr) throw new NotFoundException('MembershipRole not found');
    await this.findMembership(mr.membershipId, actor);
    return mr;
  }

  async updateMembershipRole(
    id: number,
    dto: UpdateMembershipRoleDto,
    actor?: WorkspaceUser,
  ) {
    const mr = await this.findOneMembershipRole(id, actor);
    await this.assertCanDelegateRole(mr.roleId, actor);
    await this.assertCanAssignMembershipRole(
      dto.membershipId ?? mr.membershipId,
      dto.roleId ?? mr.roleId,
      actor,
    );
    Object.assign(mr, dto);
    return this.membershipRoleRepository.save(mr);
  }

  async removeMembershipRole(id: number, actor?: WorkspaceUser) {
    const mr = await this.findOneMembershipRole(id, actor);
    await this.assertCanDelegateRole(mr.roleId, actor);
    await this.membershipRoleRepository.remove(mr);
  }
}
