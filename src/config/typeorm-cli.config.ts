import { DataSource } from 'typeorm';
import { config } from 'dotenv';

import { User } from '../users/entities/user.entity';
import { Company } from '../companies/entities/company.entity';
import { Membership } from '../memberships/entities/membership.entity';
import { MembershipRole } from '../membership-roles/entities/membership-role.entity';
import { Role } from '../roles/entities/role.entity';
import { RolePermission } from '../role-permissions/entities/role-permission.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { Menu } from '../menus/entities/menu.entity';
import { MenuPermission } from '../menu-permissions/entities/menu-permission.entity';
import { Session } from '../sessions/entities/session.entity';
import { PasswordReset } from '../password-resets/entities/password-reset.entity';
import { ProductImage } from '../products/entities/product-image.entity';
import { ProductVariant } from '../products/entities/product-variant.entity';
import { Category } from '../category/entities/category.entity';
import { Product } from '../products/entities/product.entity';

config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,

  entities: [
    User,
    Company,
    Membership,
    MembershipRole,
    Role,
    RolePermission,
    Permission,
    Menu,
    MenuPermission,
    Session,
    PasswordReset,
    Category,
    ProductImage,
    ProductVariant,
    Product,
  ],

  migrations: ['src/migrations/*.ts'],
});
