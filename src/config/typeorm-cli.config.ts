import { DataSource } from 'typeorm';
import { config } from 'dotenv';

import { User } from '../modules/access-control/users/entities/user.entity';
import { Company } from '../modules/tenant/companies/entities/company.entity';
import { Role } from '../modules/access-control/roles/entities/role.entity';
import { Permission } from '../modules/access-control/permissions/entities/permission.entity';
import { Menu } from '../modules/navigation/menus/entities/menu.entity';
import { Session } from '../modules/access-control/sessions/entities/session.entity';
import { PasswordReset } from '../modules/access-control/password-resets/entities/password-reset.entity';
import { ProductImage } from '../modules/catalog/products/entities/product-image.entity';
import { ProductVariant } from '../modules/catalog/products/entities/product-variant.entity';
import { Category } from '../modules/catalog/category/entities/category.entity';
import { Subcategory } from '../modules/catalog/subcategory/entities/subcategory.entity';
import { Product } from '../modules/catalog/products/entities/product.entity';
import { Carta } from '../modules/catalog/menus/entities/carta.entity';
import { Membership } from '../modules/tenant/companies/entities/membership.entity';
import { MembershipRole } from '../modules/access-control/roles/entities/membership-role.entity';
import { RolePermission } from '../modules/access-control/roles/entities/role-permission.entity';
import { MenuPermission } from '../modules/navigation/menus/entities/menu-permission.entity';
import { Table } from '../modules/tables/entities/table.entity';
import { Invoice } from '../modules/billing/entities/invoice.entity';
import { Client } from '../modules/billing/entities/client.entity';
import { Payment } from '../modules/sales/entities/payment.entity';
import { OrderDetail } from '../modules/sales/entities/order-detail.entity';
import { Order } from '../modules/sales/entities/order.entity';
import { Document } from '../modules/sales/entities/document.entity';
import { WhatsappLog } from '../modules/sales/entities/whatsapp-log.entity';
import { CashMovement } from '../modules/cashier/entities/cash-movement.entity';
import { Cash } from '../modules/cashier/entities/cash.entity';
import { Plan } from '../modules/subscription/entities/plan.entity';
import { CompanyPayment } from '../modules/subscription/entities/company-payment.entity';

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
    Carta,
    MenuPermission,
    Session,
    PasswordReset,
    Category,
    ProductImage,
    ProductVariant,
    Product,
    Subcategory,
    Table,
    Cash,
    CashMovement,
    Order,
    OrderDetail,
    Payment,
    Client,
    Invoice,
    Document,
    WhatsappLog,
    Plan,
    CompanyPayment,
  ],

  migrations: ['src/migrations/*.ts'],
});
