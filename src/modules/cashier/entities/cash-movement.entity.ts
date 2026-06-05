import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Cash } from './cash.entity';

@Entity('cash_movement')
export class CashMovement {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Cash, (cash) => cash.cashMovements)
  cash: Cash;

  @Column({
    name: 'type',
    nullable: true,
    enum: ['INGRESO', 'EGRESO'],
  })
  type: string;

  @Column({
    name: 'monto',
    nullable: true,
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  monto: number;

  @Column({
    name: 'descripcion',
    nullable: true,
    type: 'varchar',
    length: 255,
  })
  descripcion: string;

  @Column({
    name: 'fecha',
    nullable: true,
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fecha: Date;
}
