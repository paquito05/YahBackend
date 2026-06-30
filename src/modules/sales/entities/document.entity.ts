import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { Order } from './order.entity';

@Entity('document')
export class Document {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order)
  order: Order;

  @Column({ nullable: true })
  type: string; // BOLETA, FACTURA

  @Column({ nullable: true })
  documentNumber: string; // DNI, RUC

  @Column({ nullable: true })
  clientName: string;

  @Column({ nullable: true })
  pdfUrl: string;

  @CreateDateColumn()
  createdAt: Date;
}
