import { WorkspaceUser } from '../../access-control/auth/authorization.service';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Role } from '../../access-control/roles/entities/role.entity';
import { Permission } from '../../access-control/permissions/entities/permission.entity';
import { RolePermission } from '../../access-control/roles/entities/role-permission.entity';
import { Menu } from '../../navigation/menus/entities/menu.entity';
import { MenuPermission } from '../../navigation/menus/entities/menu-permission.entity';
import { Company } from './entities/company.entity';
import { CreateCompanyDto, UpdateCompanyDto } from './dto';
import { Membership } from './entities/membership.entity';
import { UpdateMembershipDto } from './dto/update-membership.dto';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { User } from '../../access-control/users/entities/user.entity';
import { MembershipRole } from '../../access-control/roles/entities/membership-role.entity';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepo: Repository<Company>,
    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateCompanyDto, existingUserId?: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Create Company
      const company = queryRunner.manager.create(Company, dto);
      const savedCompany = await queryRunner.manager.save(company);
      const companyId = savedCompany.id;

      // 2. Fetch all global permissions
      const permissions = await queryRunner.manager.find(Permission);
      const getPermId = (code: string) => permissions.find((p) => p.code === code)?.id;

      // 3. Create Roles
      const adminRole = queryRunner.manager.create(Role, { name: 'Tenant Admin', description: 'Dueño de sucursal', companyId, isSystem: true });
      await queryRunner.manager.save([adminRole]);

      // 4. Assign Permissions to Roles
      const rolePerms = [];
      for (const p of permissions) {
        if (!p.code.startsWith('system') && !p.code.startsWith('companies')) {
          rolePerms.push(queryRunner.manager.create(RolePermission, { roleId: adminRole.id, permissionId: p.id }));
        }
      }
      if (rolePerms.length > 0) {
        await queryRunner.manager.save(rolePerms);
      }

      // 5. Create Menus
      const mDashboard = queryRunner.manager.create(Menu, { label: 'Dashboard', type: 'menu', icon: 'fas fa-home', path: '/mis-sucursales', companyId, order: 1, isActive: true });
      const mPOS = queryRunner.manager.create(Menu, { label: 'PUNTO DE VENTA', type: 'submenu', icon: 'fas fa-store', companyId, order: 2, isActive: true });
      const mCatalog = queryRunner.manager.create(Menu, { label: 'CATÁLOGO', type: 'submenu', icon: 'fas fa-book', companyId, order: 3, isActive: true });
      const mConfig = queryRunner.manager.create(Menu, { label: 'CONFIGURACIÓN', type: 'submenu', icon: 'fas fa-cog', companyId, order: 4, isActive: true });
      
      await queryRunner.manager.save([mDashboard, mPOS, mCatalog, mConfig]);

      const mCaja = queryRunner.manager.create(Menu, { label: 'Caja', type: 'menu', path: '/pos/caja', parentId: mPOS.id, companyId, order: 1, isActive: true });
      const mFacturacion = queryRunner.manager.create(Menu, { label: 'Facturación', type: 'menu', path: '/pos/facturacion', parentId: mPOS.id, companyId, order: 2, isActive: true });
      const mOrdenes = queryRunner.manager.create(Menu, { label: 'Órdenes', type: 'menu', path: '/pos/historial', parentId: mPOS.id, companyId, order: 3, isActive: true });
      const mCocina = queryRunner.manager.create(Menu, { label: 'Cocina', type: 'menu', path: '/pos/cocina', parentId: mPOS.id, companyId, order: 4, isActive: true });
      const mNuevoPedido = queryRunner.manager.create(Menu, { label: 'Nuevo Pedido', type: 'menu', path: '/pos/pedidos', parentId: mPOS.id, companyId, order: 5, isActive: true });
      const mMesas = queryRunner.manager.create(Menu, { label: 'Mesas', type: 'menu', path: '/pos/mesas', parentId: mPOS.id, companyId, order: 6, isActive: true });
      
      const mCartas = queryRunner.manager.create(Menu, { label: 'Cartas', type: 'menu', path: '/productos', parentId: mCatalog.id, companyId, order: 1, isActive: true });
      const mProductos = queryRunner.manager.create(Menu, { label: 'Productos', type: 'menu', path: '/catalogo', parentId: mCatalog.id, companyId, order: 2, isActive: true });
      
      const mRoles = queryRunner.manager.create(Menu, { label: 'Roles', type: 'menu', path: '/roles', parentId: mConfig.id, companyId, order: 1, isActive: true });
      const mUsuarios = queryRunner.manager.create(Menu, { label: 'Usuarios', type: 'menu', path: '/usuarios', parentId: mConfig.id, companyId, order: 2, isActive: true });
      
      await queryRunner.manager.save([
        mCaja, mFacturacion, mOrdenes, mCocina, mNuevoPedido, mMesas,
        mCartas, mProductos, 
        mRoles, mUsuarios
      ]);

      // 6. Assign Permissions to Menus
      const menuPerms = [];
      const addMp = (menuId: number, code: string) => {
        const pId = getPermId(code);
        if (pId) menuPerms.push(queryRunner.manager.create(MenuPermission, { menuId, permissionId: pId }));
      };

      addMp(mDashboard.id, 'dashboard.view');
      addMp(mCaja.id, 'pos.caja');
      addMp(mMesas.id, 'pos.mesas');
      addMp(mNuevoPedido.id, 'pos.pedidos');
      addMp(mCocina.id, 'pos.cocina');
      addMp(mOrdenes.id, 'pos.historial');
      addMp(mFacturacion.id, 'pos.facturacion');
      
      addMp(mCartas.id, 'inventory.productos');
      addMp(mProductos.id, 'inventory.productos'); 
      
      addMp(mUsuarios.id, 'users.manage');
      addMp(mRoles.id, 'roles.manage');

      if (menuPerms.length > 0) {
        await queryRunner.manager.save(menuPerms);
      }

      // 7. Create Admin User / Assign Existing User
      let userIdToAssign = existingUserId;
      
      if (!userIdToAssign && dto.adminEmail && dto.adminPassword) {
        let user = await queryRunner.manager.findOne(User, { where: { email: dto.adminEmail } });
        if (!user) {
          user = queryRunner.manager.create(User, {
            email: dto.adminEmail,
            passwordHash: await bcrypt.hash(dto.adminPassword, 10),
            firstName: 'Admin',
            isActive: true,
          });
          user = await queryRunner.manager.save(user);
        }
        userIdToAssign = user.id;
      }

      if (userIdToAssign) {
        const membership = queryRunner.manager.create(Membership, {
          userId: userIdToAssign,
          companyId: savedCompany.id,
          status: 'ACTIVE',
        });
        const savedMembership = await queryRunner.manager.save(membership);

        const membershipRole = queryRunner.manager.create(MembershipRole, {
          membershipId: savedMembership.id,
          roleId: adminRole.id,
        });
        await queryRunner.manager.save(membershipRole);
      }

      await queryRunner.commitTransaction();
      return savedCompany;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  findAll(user?: WorkspaceUser) {
    if (!user || user.isSuperAdmin) return this.companyRepo.find();
    return this.companyRepo.findBy({ memberships: { userId: user.sub, status: 'ACTIVE' } });
  }

  async getCompaniesMetrics() {
    try {
      const companies = await this.companyRepo
        .createQueryBuilder('company')
        .loadRelationCountAndMap('company.productsCount', 'company.products')
        .loadRelationCountAndMap('company.tablesCount', 'company.tables')
        .loadRelationCountAndMap('company.membershipsCount', 'company.memberships')
        .loadRelationCountAndMap('company.categoriesCount', 'company.categories')
        .leftJoinAndSelect('company.orders', 'orders', 'orders.state = :state', { state: 'PAGADO' })
        .leftJoinAndSelect('orders.payments', 'payments')
        .getMany();

      return companies.map((c: any) => {
        const paidOrders = c.orders || [];
        const totalOrders = paidOrders.length;
        const totalRevenue = paidOrders.reduce((sum, o) => {
          const orderTotal = o.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? Number(o.total) ?? 0;
          return sum + orderTotal;
        }, 0);

        // Eliminamos el arreglo orders de la respuesta final por eficiencia
        delete c.orders;
        
        return {
          ...c,
          totalOrders,
          totalRevenue
        };
      });
    } catch (error) {
      console.error('Error in getCompaniesMetrics:', error);
      throw error;
    }
  }

  async findOne(id: number, user?: WorkspaceUser) {
    const where = !user || user.isSuperAdmin
      ? { id }
      : { id, memberships: { userId: user.sub, status: 'ACTIVE' as const } };
    const company = await this.companyRepo.findOneBy(where);
    if (!company) throw new NotFoundException('Empresa no encontrada');
    return company;
  }

  async update(id: number, dto: UpdateCompanyDto) {
    const company = await this.findOne(id);
    Object.assign(company, dto);
    return this.companyRepo.save(company);
  }

  async remove(id: number) {
    const company = await this.findOne(id);
    await this.companyRepo.remove(company);
    return { message: 'Empresa eliminada correctamente' };
  }

  //------Membership

  async createMembership(dto: CreateMembershipDto) {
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

  findAllMembership() {
    return this.membershipRepo.find({
      relations: ['user', 'company'],
    });
  }

  async findOneMembership(id: number) {
    const membership = await this.membershipRepo.findOne({
      where: { id },
      relations: ['user', 'company'],
    });

    if (!membership) {
      throw new NotFoundException('Membership no encontrado');
    }

    return membership;
  }

  async updateMembership(id: number, dto: UpdateMembershipDto) {
    const membership = await this.findOneMembership(id);
    Object.assign(membership, dto);
    return this.membershipRepo.save(membership);
  }

  async removeMembership(id: number) {
    const membership = await this.findOneMembership(id);
    await this.membershipRepo.remove(membership);
    return { message: 'Membership eliminado' };
  }
}
