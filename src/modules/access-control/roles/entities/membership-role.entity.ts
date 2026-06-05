import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';
import { Membership } from '../../../tenant/companies/entities/membership.entity';
import { Role } from '../../roles/entities/role.entity';

@Entity('membership_roles')
export class MembershipRole {
  @PrimaryGeneratedColumn()
  id: number;

  // MEMBERSHIP
  @ManyToOne(() => Membership, (membership) => membership.membershipRoles, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'membership_id' })
  membership: Membership;

  @Column({ name: 'membership_id' })
  membershipId: number;

  // ROLE
  @ManyToOne(() => Role, {
    eager: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @Column({ name: 'role_id' })
  roleId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
