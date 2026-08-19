import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  ManyToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Category } from '../../category/entities/category.entity';
import { ProductVariant } from './product-variant.entity';
import { ProductImage } from './product-image.entity';
import { Company } from '../../../tenant/companies/entities/company.entity';
import { OrderDetail } from '../../../sales/entities/order-detail.entity';
import { Carta } from '../../menus/entities/carta.entity';

@Entity('products')
@Index('unique_product_slug_company', ['slug', 'company'], { unique: true })
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true, unique: true })
  code: string;

  @Column()
  name: string;

  @Column()
  slug: string;

  @Column('text')
  description: string;

  @Column({ name: 'short_description', nullable: true })
  shortDescription: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'is_featured', default: false })
  isFeatured: boolean;

  // Precio base (si no hay variantes)
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  // Stock general (si no hay variantes)
  @Column({ default: 0 })
  stock: number;

  @Column({
    name: 'gender',
    nullable: true,
    enum: ['male', 'female', 'unisex'],
  })
  gender: string;

  // Relación con categoría
  @ManyToOne(() => Category, (category) => category.products)
  category: Category;

  // Relación con company (IMPORTANTE para futuro multi-company)
  @ManyToOne(() => Company, (company) => company.products)
  company: Company;

  // Variantes (color, talla, etc.)
  @OneToMany(() => ProductVariant, (variant) => variant.product, {
    cascade: true,
  })
  variants: ProductVariant[];

  // Imágenes
  @OneToMany(() => ProductImage, (image) => image.product, {
    cascade: true,
  })
  images: ProductImage[];

  // Menus / Cartas
  @ManyToMany(() => Carta, (carta) => carta.products)
  cartas: Carta[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => OrderDetail, (orderDetail) => orderDetail.product)
  orderDetails: OrderDetail[];
}
