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
import { Client } from './client.entity';
import { Order } from '../../sales/entities/order.entity';

@Entity('invoice')
export class Invoice {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => Order, (order) => order.invoice)
  order: Order;

  @ManyToOne(() => Client, (client) => client.invoices)
  client: Client;

  @Column({
    name: 'type',
    nullable: true,
    enum: ['FACTURA', 'BOLETA'],
  })
  type: string;

  @Column({
    name: 'serie',
    nullable: true,
  })
  serie: string;

  @Column({
    name: 'number',
    nullable: true,
  })
  number: string;

  @Column({
    name: 'total',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  total: number;

  @Column({
    name: 'state_sunat',
    nullable: true,
  })
  stateSunat: string;

  @Column({
    name: 'date',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  date: Date;
}
