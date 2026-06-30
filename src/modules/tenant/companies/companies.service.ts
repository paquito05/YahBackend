import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { CreateCompanyDto, UpdateCompanyDto } from './dto';
import { Membership } from './entities/membership.entity';
import { UpdateMembershipDto } from './dto/update-membership.dto';
import { CreateMembershipDto } from './dto/create-membership.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepo: Repository<Company>,
    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
  ) {}

  create(dto: CreateCompanyDto) {
    const company = this.companyRepo.create(dto);
    return this.companyRepo.save(company);
  }

  findAll() {
    return this.companyRepo.find();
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

  async findOne(id: number) {
    const company = await this.companyRepo.findOne({ where: { id } });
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
