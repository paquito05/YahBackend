import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
  CreateDateColumn,
  Unique,
} from 'typeorm';
import { Menu } from '../../menus/entities/menu.entity';
import { Permission } from '../../permissions/entities/permission.entity';

@Entity('menu_permissions')
@Unique(['menuId', 'permissionId'])
export class MenuPermission {
  @PrimaryGeneratedColumn()
  id: number;

  // 🔗 MENU
  @ManyToOne(() => Menu, (menu) => menu.menuPermissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'menu_id' })
  menu: Menu;

  @Column({ name: 'menu_id' })
  menuId: number;

  // 🔗 PERMISSION
  @ManyToOne(() => Permission, {
    eager: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'permission_id' })
  permission: Permission;

  @Column({ name: 'permission_id' })
  permissionId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
