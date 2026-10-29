import {
  Injectable,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan } from './entities/plan.entity';
import { CompanyPayment } from './entities/company-payment.entity';
import { Company } from '../tenant/companies/entities/company.entity';
import { CreateCompanyPaymentDto } from './dto/create-company-payment.dto';
import { UpdateCompanyPlanDto } from './dto/update-company-plan.dto';

const DEFAULT_PLANS = [
  {
    name: 'Starter',
    description: 'Para negocios que empiezan a crecer.',
    price: 29,
    billingCycle: 'monthly',
    features: JSON.stringify([
      'Hasta 3 usuarios',
      '1 sucursal',
      'Mesas y pedidos',
      'Caja y reportes básicos',
    ]),
  },
  {
    name: 'Growth',
    description: 'Para equipos que necesitan automatizar.',
    price: 89,
    billingCycle: 'monthly',
    features: JSON.stringify([
      'Usuarios ilimitados',
      'Sucursales ilimitadas',
      'Delivery y fidelización',
      'Reportes avanzados',
      'Soporte prioritario',
    ]),
  },
  {
    name: 'Enterprise',
    description: 'Para operaciones a gran escala.',
    price: 0,
    billingCycle: 'custom',
    features: JSON.stringify([
      'Todo lo de Growth',
      'Atención dedicada',
      'Integraciones personalizadas',
      'SLA garantizado',
    ]),
  },
];

@Injectable()
export class SubscriptionService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Plan)
    private readonly planRepo: Repository<Plan>,
    @InjectRepository(CompanyPayment)
    private readonly paymentRepo: Repository<CompanyPayment>,
    @InjectRepository(Company)
    private readonly companyRepo: Repository<Company>,
  ) {}

  async onApplicationBootstrap() {
    const count = await this.planRepo.count();
    if (count === 0) {
      await this.planRepo.save(DEFAULT_PLANS.map((p) => this.planRepo.create(p)));
    }
  }

  listPlans() {
    return this.planRepo
      .find({ where: { isActive: true }, order: { id: 'ASC' } })
      .then((plans) => plans.map((p) => this.mapPlan(p)));
  }

  private mapPlan(plan: Plan) {
    return {
      ...plan,
      price: Number(plan.price),
      features: this.parseFeatures(plan.features),
    };
  }

  private parseFeatures(raw?: string | null): string[] {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }

  async getMySubscription(companyId: number) {
    const company = await this.companyRepo.findOne({
      where: { id: companyId },
      relations: ['plan'],
    });
    if (!company) throw new NotFoundException('Empresa no encontrada');
    return this.buildSubscription(company);
  }

  private async buildSubscription(company: Company) {
    const lastPayment = await this.paymentRepo.findOne({
      where: { companyId: company.id },
      order: { paidAt: 'DESC' },
      relations: ['plan'],
    });

    return {
      company: {
        id: company.id,
        name: company.name,
        legalName: company.legalName,
        documentNumber: company.documentNumber,
        status: company.status,
      },
      plan: company.plan ? this.mapPlan(company.plan) : null,
      planStatus: company.planStatus,
      planRenewsOn: company.planRenewsOn,
      trialEndsOn: company.trialEndsOn,
      lastPayment: lastPayment ? this.mapPayment(lastPayment) : null,
    };
  }

  async getMyPayments(companyId: number) {
    const payments = await this.paymentRepo.find({
      where: { companyId },
      order: { paidAt: 'DESC' },
      relations: ['plan'],
    });
    return payments.map((p) => this.mapPayment(p));
  }

  async getCompaniesSubscriptions() {
    const companies = await this.companyRepo.find({
      relations: ['plan', 'payments'],
    });

    return companies.map((c: any) => {
      const payments = c.payments || [];
      payments.sort(
        (a: any, b: any) =>
          new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime(),
      );
      const lastPayment = payments[0] || null;
      delete c.payments;

      return {
        ...c,
        plan: c.plan ? this.mapPlan(c.plan) : null,
        lastPayment: lastPayment ? this.mapPayment(lastPayment) : null,
        paidCount: payments.length,
      };
    });
  }

  async getAllPayments(filters?: {
    companyId?: number;
    status?: string;
    period?: string;
  }) {
    const qb = this.paymentRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.company', 'company')
      .leftJoinAndSelect('p.plan', 'plan')
      .orderBy('p.paidAt', 'DESC');

    if (filters?.companyId) {
      qb.andWhere('p.companyId = :companyId', {
        companyId: filters.companyId,
      });
    }
    if (filters?.status) {
      qb.andWhere('p.status = :status', { status: filters.status });
    }
    if (filters?.period) {
      qb.andWhere('p.period = :period', { period: filters.period });
    }

    const payments = await qb.getMany();
    return payments.map((p) => this.mapPayment(p));
  }

  async registerPayment(dto: CreateCompanyPaymentDto, userId?: number) {
    const company = await this.companyRepo.findOne({
      where: { id: dto.companyId },
    });
    if (!company) throw new NotFoundException('Empresa no encontrada');

    let plan: Plan | null = null;
    if (dto.planId) {
      plan = await this.planRepo.findOne({ where: { id: dto.planId } });
      if (!plan) throw new NotFoundException('Plan no encontrado');
    }

    const receiptNumber = await this.nextReceiptNumber();

    const payment = this.paymentRepo.create({
      companyId: dto.companyId,
      planId: plan ? plan.id : null,
      period: dto.period,
      amount: dto.amount,
      method: dto.method ?? 'transferencia',
      reference: dto.reference ?? null,
      status: dto.status ?? 'COMPLETED',
      receiptNumber,
      paidAt: dto.paidAt ? new Date(dto.paidAt) : new Date(),
      createdBy: userId ?? null,
    });

    const saved = await this.paymentRepo.save(payment);

    if (plan && dto.status !== 'FAILED') {
      company.planId = plan.id;
      company.planStatus = 'ACTIVE';
      const base =
        company.planRenewsOn && new Date(company.planRenewsOn) > new Date()
          ? new Date(company.planRenewsOn)
          : new Date();
      const next = new Date(base);
      next.setMonth(next.getMonth() + 1);
      company.planRenewsOn = next;
      await this.companyRepo.save(company);
    }

    const withRelations = await this.paymentRepo.findOne({
      where: { id: saved.id },
      relations: ['company', 'plan'],
    });
    return this.mapPayment(withRelations);
  }

  async updateCompanyPlan(companyId: number, dto: UpdateCompanyPlanDto) {
    const company = await this.companyRepo.findOne({
      where: { id: companyId },
    });
    if (!company) throw new NotFoundException('Empresa no encontrada');

    if (dto.planId !== undefined) {
      const plan = await this.planRepo.findOne({ where: { id: dto.planId } });
      if (!plan) throw new NotFoundException('Plan no encontrado');
      company.planId = plan.id;
    }
    if (dto.planStatus !== undefined) company.planStatus = dto.planStatus;
    if (dto.planRenewsOn !== undefined) {
      company.planRenewsOn = dto.planRenewsOn ? new Date(dto.planRenewsOn) : null;
    }
    if (dto.trialEndsOn !== undefined) {
      company.trialEndsOn = dto.trialEndsOn ? new Date(dto.trialEndsOn) : null;
    }

    await this.companyRepo.save(company);
    return this.getMySubscription(companyId);
  }

  private async nextReceiptNumber(): Promise<string> {
    const latest = await this.paymentRepo.find({
      order: { id: 'DESC' },
      take: 1,
    });
    const next = (latest[0]?.id ?? 0) + 1;
    return `PAG-${String(next).padStart(6, '0')}`;
  }

  private mapPayment(payment: any) {
    return {
      ...payment,
      amount: Number(payment.amount),
      plan: payment.plan ? this.mapPlan(payment.plan) : null,
    };
  }
}