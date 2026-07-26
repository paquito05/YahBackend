const { DataSource } = require('typeorm');

const ds = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'postgres',
  database: 'auth_platform',
});

async function run() {
  await ds.initialize();
  console.log('DB connected');

  const companyId = 1;
  console.log('Restoring menus for Super Admin (Company 1)...');

  // Delete all existing menus for company 1
  const existingMenus = await ds.query('SELECT id FROM menus WHERE company_id = $1', [companyId]);
  if (existingMenus.length > 0) {
    const menuIds = existingMenus.map(m => m.id);
    await ds.query('DELETE FROM menu_permissions WHERE menu_id = ANY($1)', [menuIds]);
    await ds.query('DELETE FROM menus WHERE company_id = $1', [companyId]);
  }

  // Insert Header 'SUPER ADMIN'
  const resHeader = await ds.query(
    'INSERT INTO menus (label, icon, path, company_id, "order", is_active, type) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
    ['SUPER ADMIN', null, null, companyId, 1, true, 'submenu']
  );
  const headerId = resHeader[0].id;

  // Insert children
  const items = [
    { label: 'Super Dashboard', path: '/admin/super-dashboard', order: 1 },
    { label: 'Empresas', path: '/admin/aplicaciones', order: 2 },
    { label: 'Roles Globales', path: '/admin/roles', order: 3 },
    { label: 'Usuarios Globales', path: '/admin/usuario', order: 4 },
  ];

  for (const item of items) {
    await ds.query(
      'INSERT INTO menus (label, icon, path, parent_id, company_id, "order", is_active, type) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [item.label, null, item.path, headerId, companyId, item.order, true, 'menu']
    );
  }

  console.log('Restored Super Admin menus!');
  process.exit(0);
}

run().catch(console.error);
