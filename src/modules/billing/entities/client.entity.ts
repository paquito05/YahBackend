import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Invoice } from './invoice.entity';
import { Order } from '../../../modules/sales/entities/order.entity';

@Entity('client')
export class Client {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({
    name: 'type_document',
    nullable: true,
    enum: ['DNI', 'RUC'],
  })
  typeDocument: string;

  @Column({
    name: 'number_document',
    nullable: true,
  })
  numberDocument: string;

  @OneToMany(() => Invoice, (invoice) => invoice.client)
  invoices: Invoice[];

  @OneToMany(() => Order, (order) => order.client)
  orders: Order[];
}
