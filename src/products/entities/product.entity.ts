import { Entity, Column, PrimaryGeneratedColumn, Decimal128 } from 'typeorm';

@Entity('product')
export class Product {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({name:'product_name'})
  name: string;

  @Column({name:'product_price'})
  price: number;

  @Column({name:'product_description'})
  description: string;
  
  @Column({name:'product_discount',nullable: true,type:'decimal'})
  discount?: number;

  @Column({name:'product_photo'})
  photo: string;
  
  @Column({name:'product_subCategory'})
  subCategory: string;

  @Column({name:'product_color'})
  color: string;

  @Column({name:'product_amount'})
  amount: number;

  @Column({name:'product_attributes'})
  attributes: string;

  @Column({name:'product_care',nullable:true})
  care?: string;
}