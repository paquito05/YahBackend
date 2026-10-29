import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Company } from '../../tenant/companies/entities/company.entity';
import { Plan } from './plan.entity';

@Entity('company_payments')
export class CompanyPayment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'company_id' })
  companyId: number;

  @ManyToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'plan_id', nullable: true })
  planId: number | null;

  @ManyToOne(() => Plan, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'plan_id' })
  plan: Plan | null;

  @Column({ length: 7 })
  period: string;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: 0 })
  amount: string | number;

  @Column({ default: 'transferencia' })
  method: string;

  @Column({ nullable: true })
  reference: string;

  @Column({ default: 'COMPLETED' })
  status: string;

  @Column({ name: 'receipt_number', unique: true })
  receiptNumber: string;

  @Column({ name: 'paid_at', type: 'timestamp', default: () => 'now()' })
  paidAt: Date;

  @Column({ name: 'created_by', nullable: true })
  createdBy: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}