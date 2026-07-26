import { Product } from '../../../catalog/products/entities/product.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  UpdateDateColumn,
  CreateDateColumn,
} from 'typeorm';
import { Membership } from './membership.entity';
import { Category } from '../../../catalog/category/entities/category.entity';
import { Table } from '../../../tables/entities/table.entity';
import { Order } from '../../../sales/entities/order.entity';
import { Carta } from '../../../catalog/menus/entities/carta.entity';

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ name: 'legal_name', nullable: true })
  legalName: string;

  @Column({ name: 'document_number', nullable: true })
  documentNumber: string;

  @Column({ default: 'ACTIVE' })
  status: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ name: 'logo_url', nullable: true })
  logoUrl: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Membership, (m) => m.company)
  memberships: Membership[];

  @OneToMany(() => Product, (product) => product.company)
  products: Product[];

  @OneToMany(() => Category, (category) => category.company)
  categories: Category[];

  @OneToMany(() => Table, (table) => table.company)
  tables: Table[];

  @OneToMany(() => Order, (order) => order.company)
  orders: Order[];

  @OneToMany(() => Carta, (carta) => carta.company)
  cartas: Carta[];
}
