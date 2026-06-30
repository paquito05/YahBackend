import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';
import { Order } from '../../sales/entities/order.entity';
import { Company } from '../../tenant/companies/entities/company.entity';

@Entity('table')
@Unique(['number', 'company'])
export class Table {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  number: string;

  @Column({
    name: 'state',
    nullable: true,
    enum: ['available', 'occupied', 'reserved', 'cleaning'],
  })
  state: string;

  @Column()
  capacity: number;

  @Column()
  isActive: boolean;

  @ManyToOne(() => Company, (company) => company.tables)
  company: Company;

  @OneToMany(() => Order, (order) => order.table)
  orders: Order[];
}
