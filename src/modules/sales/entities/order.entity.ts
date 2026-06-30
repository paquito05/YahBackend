import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';
import { Table } from '../../tables/entities/table.entity';
import { User } from '../../access-control/users/entities/user.entity';
import { OrderDetail } from './order-detail.entity';
import { Payment } from './payment.entity';
import { Invoice } from '../../billing/entities/invoice.entity';
import { Client } from '../../billing/entities/client.entity';
import { Company } from '../../tenant/companies/entities/company.entity';
import { Document } from './document.entity';

@Entity('order')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company, (company) => company.orders, { nullable: true })
  company: Company;

  @ManyToOne(() => Table, (table) => table.orders, { nullable: true })
  table: Table;

  @ManyToOne(() => User, (user) => user.orders, { nullable: true })
  user: User;

  @ManyToOne(() => Client, (client) => client.orders, { nullable: true })
  client: Client;

  @Column({
    name: 'state',
    nullable: true,
    enum: ['ABIERTO', 'PAGADO', 'CANCELADO'],
  })
  state: string;

  @Column({ nullable: true })
  clientName: string;

  @Column({
    name: 'fecha',
    nullable: true,
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fecha: Date;

  @Column({
    name: 'type',
    nullable: true,
    enum: ['MESA', 'DOMICILIO', 'RECOGER', 'BARRA'],
  })
  type: string;

  @Column({
    name: 'total',
    nullable: true,
    type: 'decimal',
    default: 0,
  })
  total: number;

  @OneToMany(() => OrderDetail, (orderDetail) => orderDetail.order)
  orderDetails: OrderDetail[];

  @OneToMany(() => Payment, (payment) => payment.order)
  payments: Payment[];

  @OneToOne(() => Invoice, (invoice) => invoice.order)
  invoice: Invoice;

  @OneToMany(() => Document, (document) => document.order)
  documents: Document[];
}
