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
import { Product } from '../../catalog/products/entities/product.entity';

@Entity('order_detail')
export class OrderDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order, (order) => order.orderDetails)
  order: Order;

  @ManyToOne(() => Product, (product) => product.orderDetails)
  product: Product;

  @Column({
    name: 'quantity',
    nullable: true,
    type: 'int',
    default: 1,
  })
  quantity: number;

  @Column({
    name: 'unit_price',
    nullable: true,
    type: 'decimal',
    default: 0,
  })
  unitPrice: number;

  @Column({
    name: 'subtotal',
    nullable: true,
    type: 'decimal',
    default: 0,
  })
  subtotal: number;

  @Column({
    name: 'state',
    nullable: true,
    enum: ['PENDIENTE', 'PREPARANDO', 'LISTO', 'ENTREGADO', 'CANCELADO'],
  })
  state: string;

  @Column({
    name: 'created_at',
    nullable: true,
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;
}
