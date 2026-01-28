import { Session } from '../../sessions/entities/session.entity';
import { Membership } from '../../memberships/entities/membership.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { PasswordReset } from '../../password-resets/entities/password-reset.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  passwordHash: string;

  @Column({ name: 'first_name', nullable: true })
  firstName: string;

  @Column({ name: 'last_name', nullable: true })
  lastName: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  //  MEMBERSHIPS
  @OneToMany(() => Membership, (m) => m.user)
  memberships: Membership[];

  //  SESSIONS
  @OneToMany(() => Session, (session) => session.user)
  sessions: Session[];

  // PASSWORD RESETS
  @OneToMany(() => PasswordReset, (pr) => pr.user)
  passwordResets: PasswordReset[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
