import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';
import { User } from '../../access-control/users/entities/user.entity';
import { CashMovement } from './cash-movement.entity';

@Entity('cash')
export class Cash {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.cashes)
  user: User;

  @Column({
    name: 'fecha_apertura',
    nullable: true,
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaApertura: Date;

  @Column({
    name: 'fecha_cierre',
    nullable: true,
    type: 'timestamp',
  })
  fechaCierre: Date;

  @Column({
    name: 'monto_apertura',
    nullable: true,
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  montoApertura: number;

  @Column({
    name: 'monto_cierre',
    nullable: true,
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  montoCierre: number;

  @OneToMany(() => CashMovement, (cashMovement) => cashMovement.cash)
  cashMovements: CashMovement[];
}
