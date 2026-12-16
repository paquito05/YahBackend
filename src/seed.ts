import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  console.log('--- Iniciando Seeding de Base de Datos ---');

  console.log('Limpiando tablas...');
  await dataSource.query('TRUNCATE TABLE carta_products CASCADE');
  await dataSource.query('TRUNCATE TABLE cartas CASCADE');
  await dataSource.query('TRUNCATE TABLE product_images CASCADE');
  await dataSource.query('TRUNCATE TABLE products CASCADE');
  await dataSource.query('TRUNCATE TABLE categories CASCADE');
  await dataSource.query('TRUNCATE TABLE menus CASCADE');
  await dataSource.query('TRUNCATE TABLE role_permissions CASCADE');
  await dataSource.query('TRUNCATE TABLE membership_roles CASCADE');
  await dataSource.query('TRUNCATE TABLE memberships CASCADE');
  await dataSource.query('TRUNCATE TABLE roles CASCADE');
  await dataSource.query('TRUNCATE TABLE permissions CASCADE');
  await dataSource.query('TRUNCATE TABLE users CASCADE');
  await dataSource.query('TRUNCATE TABLE companies CASCADE');

  console.log('Insertando Permisos Globales...');
  const permissions = [
    // Empresas (SaaS Admin)
    {
      code: 'companies.view',
      name: 'Ver Empresas',
      description: 'Ver todas las empresas',
      module: 'Empresas',
    },
    {
      code: 'companies.manage',
      name: 'Gestionar Empresas',
      description: 'Crear, editar, deshabilitar',
      module: 'Empresas',
    },
    // Sistema
    {
      code: 'system.admin',
      name: 'Super Admin',
      description: 'Acceso total',
      module: 'Sistema',
    },
    // Sucursal - Dashboard
    {
      code: 'dashboard.view',
      name: 'Ver Dashboard',
      description: 'Ver métricas y dashboard',
      module: 'Dashboard',
    },
    // Sucursal - POS
    {
      code: 'pos.caja',
      name: 'Caja',
      description: 'Abrir, cerrar, cobrar',
      module: 'Punto de Venta',
    },
    {
      code: 'pos.mesas',
      name: 'Mesas',
      description: 'Atender mesas, comandas',
      module: 'Punto de Venta',
    },
    {
      code: 'pos.pedidos',
      name: 'Pedidos',
      description: 'Gestionar pedidos (delivery, recojo)',
      module: 'Punto de Venta',
    },
    {
      code: 'pos.cocina',
      name: 'Cocina',
      description: 'Pantalla de preparación',
      module: 'Punto de Venta',
    },
    {
      code: 'pos.historial',
      name: 'Historial',
      description: 'Ver historial de ventas',
      module: 'Punto de Venta',
    },
    {
      code: 'pos.facturacion',
      name: 'Facturación',
      description: 'Gestionar facturación electrónica',
      module: 'Punto de Venta',
    },
    {
      code: 'pos.comprobante',
      name: 'Comprobantes',
      description: 'Ver e imprimir comprobantes de pago',
      module: 'Punto de Venta',
    },
    {
      code: 'pos.reportes',
      name: 'Reportes',
      description: 'Ver reportes del POS',
      module: 'Punto de Venta',
    },
    // Sucursal - Sucursales
    {
      code: 'workspace.sucursales',
      name: 'Sucursales',
      description: 'Administrar sucursales',
      module: 'Sucursales',
    },
    // Sucursal - Catálogo
    {
      code: 'inventory.view',
      name: 'Ver Catálogo',
      description: 'Ver productos',
      module: 'Catálogo',
    },
    {
      code: 'inventory.manage',
      name: 'Gestionar Catálogo',
      description: 'Crear productos, categorías',
      module: 'Catálogo',
    },
    {
      code: 'inventory.productos',
      name: 'Productos',
      description: 'Gestionar productos',
      module: 'Catálogo',
    },
    {
      code: 'inventory.categorias',
      name: 'Categorías',
      description: 'Gestionar categorías',
      module: 'Catálogo',
    },
    {
      code: 'inventory.subcategorias',
      name: 'Subcategorías',
      description: 'Gestionar subcategorías',
      module: 'Catálogo',
    },
    {
      code: 'inventory.modificadores',
      name: 'Modificadores',
      description: 'Gestionar modificadores de productos',
      module: 'Catálogo',
    },
    {
      code: 'inventory.promociones',
      name: 'Promociones',
      description: 'Gestionar promociones',
      module: 'Catálogo',
    },
    {
      code: 'inventory.catalogo',
      name: 'Catálogo',
      description: 'Gestionar el catálogo de venta',
      module: 'Catálogo',
    },
    {
      code: 'inventory.ventas',
      name: 'Ventas',
      description: 'Gestionar ventas y cobros',
      module: 'Catálogo',
    },
    {
      code: 'inventory.mesas',
      name: 'Mesas / Áreas',
      description: 'Administrar mesas y áreas',
      module: 'Catálogo',
    },
    {
      code: 'inventory.clientes',
      name: 'Clientes',
      description: 'Gestionar clientes',
      module: 'Catálogo',
    },
    {
      code: 'inventory.gastos',
      name: 'Gastos',
      description: 'Registrar y ver gastos',
      module: 'Catálogo',
    },
    {
      code: 'inventory.reportes',
      name: 'Reportes',
      description: 'Ver reportes de inventario',
      module: 'Catálogo',
    },
    {
      code: 'inventory.fidelizacion',
      name: 'Fidelización',
      description: 'Puntos y fidelización de clientes',
      module: 'Catálogo',
    },
    {
      code: 'inventory.delivery',
      name: 'Delivery',
      description: 'Gestionar deliveries y repartos',
      module: 'Catálogo',
    },
    // Sucursal - Configuración
    {
      code: 'users.manage',
      name: 'Gestionar Usuarios',
      description: 'Administrar personal',
      module: 'Configuración',
    },
    {
      code: 'roles.manage',
      name: 'Gestionar Roles',
      description: 'Administrar roles',
      module: 'Configuración',
    },
    {
      code: 'settings.autorizacion',
      name: 'Autorización',
      description: 'Aprobar solicitudes y autorizaciones',
      module: 'Configuración',
    },
  ];

  await dataSource
    .createQueryBuilder()
    .insert()
    .into('permissions')
    .values(permissions)
    .execute();

  const allPerms = await dataSource.query('SELECT * FROM permissions');

  // Helper para buscar id por code
  const getPermId = (code: string) =>
    allPerms.find((p: any) => p.code === code)?.id;

  console.log('Insertando Empresas...');
  await dataSource.query(
    `INSERT INTO companies (id, name, legal_name, status) VALUES (1, 'Yah Solutions', 'YAH SAC', 'ACTIVE')`,
  );
  await dataSource.query(
    `INSERT INTO companies (id, name, legal_name, status) VALUES (2, 'La Parrilla', 'Parrilla SRL', 'ACTIVE')`,
  );

  console.log('Insertando Usuarios...');
  const saltRounds = 10;
  const superpwd = await bcrypt.hash('admin', saltRounds);
  const tenantpwd = await bcrypt.hash('123', saltRounds);

  await dataSource.query(
    `INSERT INTO users (id, email, password_hash, first_name, last_name, is_active) VALUES (1, 'samuel.john.11.jsas@gmail.com', '${superpwd}', 'Samuel', 'Admin', true)`,
  );
  await dataSource.query(
    `INSERT INTO users (id, email, password_hash, first_name, last_name, is_active) VALUES (2, 'admin@laparrilla.com', '${tenantpwd}', 'Juan', 'Tenant', true)`,
  );
  await dataSource.query(
    `INSERT INTO users (id, email, password_hash, first_name, last_name, is_active) VALUES (3, 'cajero@laparrilla.com', '${tenantpwd}', 'Maria', 'Cajera', true)`,
  );
  await dataSource.query(
    `INSERT INTO users (id, email, password_hash, first_name, last_name, is_active) VALUES (4, 'mozo@laparrilla.com', '${tenantpwd}', 'Pedro', 'Mozo', true)`,
  );

  console.log('Insertando Membresías...');
  await dataSource.query(
    `INSERT INTO memberships (id, user_id, company_id, status) VALUES (1, 1, 1, 'ACTIVE')`,
  );
  await dataSource.query(
    `INSERT INTO memberships (id, user_id, company_id, status) VALUES (2, 2, 2, 'ACTIVE')`,
  );
  await dataSource.query(
    `INSERT INTO memberships (id, user_id, company_id, status) VALUES (3, 3, 2, 'ACTIVE')`,
  );
  await dataSource.query(
    `INSERT INTO memberships (id, user_id, company_id, status) VALUES (4, 4, 2, 'ACTIVE')`,
  );

  console.log('Insertando Roles...');
  await dataSource.query(
    `INSERT INTO roles (id, name, description, company_id) VALUES (1, 'SaaS Super Admin', 'Administrador global', 1)`,
  );
  await dataSource.query(
    `INSERT INTO roles (id, name, description, company_id) VALUES (2, 'Tenant Admin', 'Dueño de sucursal', 2)`,
  );
  await dataSource.query(
    `INSERT INTO roles (id, name, description, company_id) VALUES (3, 'Cajero', 'Cobros', 2)`,
  );
  await dataSource.query(
    `INSERT INTO roles (id, name, description, company_id) VALUES (4, 'Mozo', 'Atención de mesas', 2)`,
  );

  console.log('Insertando Menús...');
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, company_id, "order", is_active) VALUES (1, 'Dashboard', 'menu', 'fas fa-home', '/dashboard-system', 1, 1, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, company_id, "order", is_active) VALUES (2, 'Empresas', 'menu', 'fas fa-building', '/aplicaciones-system', 1, 2, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, company_id, "order", is_active) VALUES (3, 'Usuarios', 'menu', 'fas fa-users', '/usuarios-system', 1, 3, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, company_id, "order", is_active) VALUES (4, 'Roles', 'menu', 'fas fa-shield-alt', '/roles-system', 1, 4, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, company_id, "order", is_active) VALUES (15, 'Permisos', 'menu', 'fas fa-key', '/permisos-system', 1, 5, true)`,
  );

  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, company_id, "order", is_active) VALUES (5, 'Dashboard', 'menu', 'fas fa-home', '/mis-sucursales', 2, 1, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, company_id, "order", is_active) VALUES (6, 'Punto de Venta', 'submenu', 'fas fa-store', null, 2, 2, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, parent_id, company_id, "order", is_active) VALUES (7, 'Caja', 'menu', 'fas fa-cash-register', '/pos/caja', 6, 2, 1, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, parent_id, company_id, "order", is_active) VALUES (8, 'Mesas', 'menu', 'fas fa-th-large', '/pos/mesas', 6, 2, 2, true)`,
  );

  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, company_id, "order", is_active) VALUES (9, 'Catálogo', 'submenu', 'fas fa-book', null, 2, 3, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, parent_id, company_id, "order", is_active) VALUES (10, 'Productos', 'menu', 'fas fa-box', '/catalogo', 9, 2, 1, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, parent_id, company_id, "order", is_active) VALUES (11, 'Categorías', 'menu', 'fas fa-tags', '/categorias', 9, 2, 2, true)`,
  );

  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, company_id, "order", is_active) VALUES (12, 'Configuración', 'submenu', 'fas fa-cog', null, 2, 4, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, parent_id, company_id, "order", is_active) VALUES (13, 'Usuarios', 'menu', 'fas fa-users', '/usuarios', 12, 2, 1, true)`,
  );
  await dataSource.query(
    `INSERT INTO menus (id, label, type, icon, path, parent_id, company_id, "order", is_active) VALUES (14, 'Roles', 'menu', 'fas fa-shield-alt', '/roles', 12, 2, 2, true)`,
  );

  console.log('Asignando Permisos a Menús (menu_permissions)...');
  await dataSource.query(`TRUNCATE TABLE menu_permissions CASCADE`);
  // SaaS
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (2, ${getPermId('companies.view')})`,
  );
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (3, ${getPermId('users.manage')})`,
  );
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (4, ${getPermId('roles.manage')})`,
  );
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (15, ${getPermId('system.admin')})`,
  );

  // Tenant
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (5, ${getPermId('dashboard.view')})`,
  );
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (7, ${getPermId('pos.caja')})`,
  );
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (8, ${getPermId('pos.mesas')})`,
  );
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (10, ${getPermId('inventory.view')})`,
  );
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (11, ${getPermId('inventory.view')})`,
  );
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (13, ${getPermId('users.manage')})`,
  );
  await dataSource.query(
    `INSERT INTO menu_permissions (menu_id, permission_id) VALUES (14, ${getPermId('roles.manage')})`,
  );

  console.log('Asignando Permisos a Roles...');
  // SaaS Admin (todo)
  for (const p of allPerms) {
    await dataSource.query(
      `INSERT INTO role_permissions (role_id, permission_id) VALUES (1, ${p.id})`,
    );
  }

  // Tenant Admin (no system, no companies.manage)
  for (const p of allPerms) {
    if (!p.code.startsWith('system') && !p.code.startsWith('companies')) {
      await dataSource.query(
        `INSERT INTO role_permissions (role_id, permission_id) VALUES (2, ${p.id})`,
      );
    }
  }

  // Cajero (caja, mesas, inventory.view)
  for (const p of allPerms) {
    if (['pos.caja', 'pos.mesas', 'inventory.view'].includes(p.code)) {
      await dataSource.query(
        `INSERT INTO role_permissions (role_id, permission_id) VALUES (3, ${p.id})`,
      );
    }
  }

  // Mozo (solo mesas)
  for (const p of allPerms) {
    if (p.code === 'pos.mesas') {
      await dataSource.query(
        `INSERT INTO role_permissions (role_id, permission_id) VALUES (4, ${p.id})`,
      );
    }
  }

  console.log('Asignando Roles a Membresías...');
  await dataSource.query(
    `INSERT INTO membership_roles (membership_id, role_id) VALUES (1, 1)`,
  ); // Samuel -> SaaS Super Admin
  await dataSource.query(
    `INSERT INTO membership_roles (membership_id, role_id) VALUES (2, 2)`,
  ); // Juan -> Tenant Admin
  await dataSource.query(
    `INSERT INTO membership_roles (membership_id, role_id) VALUES (3, 3)`,
  ); // Maria -> Cajero
  await dataSource.query(
    `INSERT INTO membership_roles (membership_id, role_id) VALUES (4, 4)`,
  );
  console.log('Insertando Categorías...');
  await dataSource.query(
    `INSERT INTO categories (id, name, slug, description, "isActive", "companyId") VALUES (1, 'Bebidas', 'bebidas', 'Gaseosas, refrescos, etc.', true, 2)`,
  );
  await dataSource.query(
    `INSERT INTO categories (id, name, slug, description, "isActive", "companyId") VALUES (2, 'Parrillas', 'parrillas', 'Carnes y parrillas', true, 2)`,
  );
  await dataSource.query(
    `INSERT INTO categories (id, name, slug, description, "isActive", "companyId") VALUES (3, 'Postres', 'postres', 'Dulces', true, 2)`,
  );

  console.log('Insertando Productos y Variantes...');
  await dataSource.query(
    `INSERT INTO products (id, name, slug, short_description, description, price, stock, is_active, "categoryId", "companyId") VALUES (1, 'Coca Cola 1L', 'coca-cola-1l', 'Gaseosa', 'Bebida gasificada 1 litro', 8.50, 50, true, 1, 2)`,
  );
  await dataSource.query(
    `INSERT INTO products (id, name, slug, short_description, description, price, stock, is_active, "categoryId", "companyId") VALUES (2, 'Parrilla Mixta', 'parrilla-mixta', 'Para 2 personas', 'Deliciosa parrilla de carne y pollo', 45.00, 20, true, 2, 2)`,
  );
  await dataSource.query(
    `INSERT INTO products (id, name, slug, short_description, description, price, stock, is_active, "categoryId", "companyId") VALUES (3, 'Lomo Saltado', 'lomo-saltado', 'Plato bandera', 'Lomo salteado con cebolla, tomate y papas', 32.00, 30, true, 2, 2)`,
  );
  await dataSource.query(
    `INSERT INTO products (id, name, slug, short_description, description, price, stock, is_active, "categoryId", "companyId") VALUES (4, 'Chicha Morada', 'chicha-morada', 'Refresco', 'Refrescante chicha morada de maíz', 6.00, 40, true, 1, 2)`,
  );
  await dataSource.query(
    `INSERT INTO products (id, name, slug, short_description, description, price, stock, is_active, "categoryId", "companyId") VALUES (5, 'Suspiro a la Limeña', 'suspiro-limeña', 'Postre criollo', 'Clásico postre de manjar blanco y merengue', 12.00, 25, true, 3, 2)`,
  );
  await dataSource.query(
    `INSERT INTO products (id, name, slug, short_description, description, price, stock, is_active, "categoryId", "companyId") VALUES (6, 'Alitas BBQ', 'alitas-bbq', 'Para compartir', 'Alitas de pollo en salsa BBQ', 28.00, 20, true, 2, 2)`,
  );

  // Imĺgenes de productos (opcional, simuladas)
  await dataSource.query(
    `INSERT INTO product_images ("productId", url, "isMain") VALUES (1, 'https://cdn.icon-icons.com/icons2/2699/PNG/512/coca_cola_logo_icon_168341.png', true)`,
  );
  await dataSource.query(
    `INSERT INTO product_images ("productId", url, "isMain") VALUES (2, 'https://cdn-icons-png.flaticon.com/512/1792/1792131.png', true)`,
  );
  await dataSource.query(
    `INSERT INTO product_images ("productId", url, "isMain") VALUES (3, 'https://cdn-icons-png.flaticon.com/512/1343/1343756.png', true)`,
  );
  await dataSource.query(
    `INSERT INTO product_images ("productId", url, "isMain") VALUES (5, 'https://cdn-icons-png.flaticon.com/512/415/415731.png', true)`,
  );

  console.log('Insertando Cartas...');
  await dataSource.query(
    `INSERT INTO cartas (id, name, description, is_active, "companyId") VALUES (1, 'Carta Principal', 'Menú principal de La Parrilla', true, 2)`,
  );
  await dataSource.query(
    `INSERT INTO cartas (id, name, description, is_active, "companyId") VALUES (2, 'Carta de Bebidas y Postres', 'Bebidas y postres de la casa', true, 2)`,
  );

  console.log('Asignando Productos a Cartas...');
  await dataSource.query(
    `INSERT INTO carta_products ("carta_id", "product_id") VALUES (1, 2)`,
  );
  await dataSource.query(
    `INSERT INTO carta_products ("carta_id", "product_id") VALUES (1, 3)`,
  );
  await dataSource.query(
    `INSERT INTO carta_products ("carta_id", "product_id") VALUES (1, 6)`,
  );
  await dataSource.query(
    `INSERT INTO carta_products ("carta_id", "product_id") VALUES (2, 1)`,
  );
  await dataSource.query(
    `INSERT INTO carta_products ("carta_id", "product_id") VALUES (2, 4)`,
  );
  await dataSource.query(
    `INSERT INTO carta_products ("carta_id", "product_id") VALUES (2, 5)`,
  );

  console.log('Insertando Mesas...');
  await dataSource.query(
    `INSERT INTO "table" (id, number, state, capacity, "isActive", "companyId") VALUES (1, 'Mesa 1', 'available', 4, true, 2)`,
  );
  await dataSource.query(
    `INSERT INTO "table" (id, number, state, capacity, "isActive", "companyId") VALUES (2, 'Mesa 2', 'occupied', 4, true, 2)`,
  );
  await dataSource.query(
    `INSERT INTO "table" (id, number, state, capacity, "isActive", "companyId") VALUES (3, 'Mesa 3', 'available', 6, true, 2)`,
  );
  await dataSource.query(
    `INSERT INTO "table" (id, number, state, capacity, "isActive", "companyId") VALUES (4, 'Mesa VIP', 'reserved', 8, true, 2)`,
  );

  console.log('--- Seeding Terminado con Éxito ---');
  await app.close();
}

bootstrap();
