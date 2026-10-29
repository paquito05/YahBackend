import { MenuPermission } from '../../../navigation/menus/entities/menu-permission.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Unique,
  OneToMany,
} from 'typeorm';

@Entity('permissions')
@Unique(['code'])
export class Permission {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 100 })
  code: string;
  // ejemplo: users.create, companies.update, roles.assign

  @OneToMany(() => MenuPermission, (mp) => mp.permission)
  menuPermissions: MenuPermission[];

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
