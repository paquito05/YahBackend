import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { Order } from './order.entity';

@Entity('whatsapp_log')
export class WhatsappLog {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order)
  order: Order;

  @Column()
  phone: string;

  @Column({ default: 'PENDING' }) // PENDING, SENT, FAILED
  status: string;

  @CreateDateColumn()
  sentAt: Date;
}
