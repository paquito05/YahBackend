import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Product } from './product.entity';

@Entity('product_variants')
export class ProductVariant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string; // Ej: "Rojo - M"

  @Column({ nullable: true })
  sku: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column({ default: 0 })
  stock: number;

  // JSON para atributos dinámicos
  @Column('jsonb', { nullable: true })
  attributes: {
    color?: string;
    size?: string;
    [key: string]: any;
  };

  @ManyToOne(() => Product, (product) => product.variants)
  product: Product;
}
