import { DataSource } from 'typeorm';

const dataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'postgres',
  database: 'auth_platform',
  synchronize: false,
});

async function run() {
  await dataSource.initialize();
  
  const newPermissions = [
    { code: 'pos.historial', name: 'Historial', description: 'Ver historial de ventas', module: 'Punto de Venta' },
    { code: 'pos.facturacion', name: 'Facturación', description: 'Gestionar facturación electrónica', module: 'Punto de Venta' },
    { code: 'pos.reportes', name: 'Reportes', description: 'Ver reportes del POS', module: 'Punto de Venta' },
    { code: 'inventory.productos', name: 'Productos', description: 'Gestionar productos', module: 'Catálogo' },
    { code: 'inventory.categorias', name: 'Categorías', description: 'Gestionar categorías', module: 'Catálogo' },
    { code: 'inventory.clientes', name: 'Clientes', description: 'Gestionar clientes', module: 'Catálogo' },
  ];
  
  for (const perm of newPermissions) {
    const exists = await dataSource.query(`SELECT id FROM permissions WHERE code = $1`, [perm.code]);
    if (exists.length === 0) {
      console.log(`Inserting ${perm.code}`);
      await dataSource.query(`INSERT INTO permissions (code, name, description) VALUES ($1, $2, $3)`, [perm.code, perm.name, perm.description]);
    }
  }
  
  // Reload permissions to get IDs
  const permissions = await dataSource.query(`SELECT id, code FROM permissions`);
  const getPermId = (code: string) => permissions.find((p: any) => p.code === code)?.id;
  
  // Update existing menu_permissions to use the more specific permissions instead of the shared ones
  const menus = await dataSource.query(`SELECT id, label FROM menus`);
  for (const m of menus) {
    let targetCode = null;
    if (m.label === 'Historial') targetCode = 'pos.historial';
    if (m.label === 'Facturación') targetCode = 'pos.facturacion';
    if (m.label === 'Reportes') targetCode = 'pos.reportes';
    if (m.label === 'Productos') targetCode = 'inventory.productos';
    if (m.label === 'Categorías') targetCode = 'inventory.categorias';
    if (m.label === 'Clientes') targetCode = 'inventory.clientes';
    
    if (targetCode) {
      const pId = getPermId(targetCode);
      if (pId) {
        // Update the menu_permission for this menu to use the new permission id
        await dataSource.query(`UPDATE menu_permissions SET permission_id = $1 WHERE menu_id = $2`, [pId, m.id]);
        console.log(`Updated menu ${m.label} to use permission ${targetCode}`);
      }
    }
  }
  
  console.log('Done mapping specific permissions!');
  await dataSource.destroy();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
