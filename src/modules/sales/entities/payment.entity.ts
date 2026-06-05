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
}
