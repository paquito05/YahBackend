import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Order } from './order.entity';

@Entity('payment')
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order, (order) => order.payments)
  order: Order;

  @Column({
    name: 'method',
    nullable: true,
    enum: ['EFECTIVO', 'TARJETA', 'YAPE', 'PLIN'],
  })
  method: string;

  @Column({
    name: 'amount',
    nullable: true,
    type: 'decimal',
    default: 0,
  })
  amount: number;

  @Column({
    name: 'provider',
    type: 'varchar',
    nullable: true,
  })
  provider?: string;

  @Column({
    name: 'external_payment_id',
    type: 'varchar',
    nullable: true,
  })
  externalPaymentId?: string;

  @Column({
    name: 'status',
    type: 'varchar',
    nullable: true,
    default: 'APPROVED',
  })
  status?: string;

  @Column({
    name: 'status_detail',
    type: 'varchar',
    nullable: true,
  })
  statusDetail?: string;

  @Column({
    name: 'idempotency_key',
    type: 'varchar',
    nullable: true,
    unique: true,
  })
  idempotencyKey?: string;

  @Column({
    name: 'currency',
    type: 'varchar',
    nullable: true,
    default: 'PEN',
  })
  currency?: string;

  @Column({
    name: 'raw_metadata',
    type: 'jsonb',
    nullable: true,
  })
  rawMetadata?: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;
}
