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

  const companies = await ds.query('SELECT id FROM companies');
  
  for (const comp of companies) {
    const companyId = comp.id;
    console.log(`Processing company ${companyId}...`);

    const existingMenus = await ds.query('SELECT id FROM menus WHERE company_id = $1', [companyId]);
    if (existingMenus.length > 0) {
      const menuIds = existingMenus.map(m => m.id);
      await ds.query('DELETE FROM menu_permissions WHERE menu_id = ANY($1)', [menuIds]);
      await ds.query('DELETE FROM menus WHERE company_id = $1', [companyId]);
    }

    const resDash = await ds.query(
      `INSERT INTO menus (label, icon, path, company_id, "order", is_active, type) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      ['Dashboard', 'layout-dashboard', '/admin/pos-dashboard', companyId, 1, true, 'menu']
    );

    const resPv = await ds.query(
      `INSERT INTO menus (label, icon, path, company_id, "order", is_active, type) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      ['PUNTO DE VENTA', 'shopping-cart', null, companyId, 2, true, 'submenu']
    );
    const pvId = resPv[0].id;
    
    const pvItems = [
      { label: 'Caja', path: '/admin/pos-caja', order: 1 },
      { label: 'Facturación', path: '/admin/pos-facturacion', order: 2 },
      { label: 'Órdenes', path: '/admin/pos-historial', order: 3 },
      { label: 'Cocina', path: '/admin/pos-cocina', order: 4 },
      { label: 'Nuevo Pedido', path: '/admin/pos-pedidos', order: 5 },
      { label: 'Mesas', path: '/admin/pos-mesas', order: 6 },
    ];
    for (const item of pvItems) {
      await ds.query(
        `INSERT INTO menus (label, icon, path, parent_id, company_id, "order", is_active, type) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [item.label, null, item.path, pvId, companyId, item.order, true, 'menu']
      );
    }

    const resCat = await ds.query(
      `INSERT INTO menus (label, icon, path, company_id, "order", is_active, type) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      ['CATÁLOGO', 'book-open', null, companyId, 3, true, 'submenu']
    );
    const catId = resCat[0].id;

    const catItems = [
      { label: 'Cartas', path: '/admin/productos', order: 1 },
      { label: 'Productos', path: '/admin/catalogo', order: 2 },
    ];
    for (const item of catItems) {
      await ds.query(
        `INSERT INTO menus (label, icon, path, parent_id, company_id, "order", is_active, type) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [item.label, null, item.path, catId, companyId, item.order, true, 'menu']
      );
    }

    const resConf = await ds.query(
      `INSERT INTO menus (label, icon, path, company_id, "order", is_active, type) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      ['CONFIGURACIÓN', 'settings', null, companyId, 4, true, 'submenu']
    );
    const confId = resConf[0].id;

    const confItems = [
      { label: 'Roles', path: '/admin/roles', order: 1 },
      { label: 'Usuarios', path: '/admin/usuario', order: 2 },
    ];
    for (const item of confItems) {
      await ds.query(
        `INSERT INTO menus (label, icon, path, parent_id, company_id, "order", is_active, type) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [item.label, null, item.path, confId, companyId, item.order, true, 'menu']
      );
    }
  }

  console.log('Remodel complete for all companies.');
  process.exit(0);
}

run().catch(console.error);
