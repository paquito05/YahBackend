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
  
  const permissions = await dataSource.query(`SELECT id, code FROM permissions`);
  const getPermId = (code: string) => permissions.find((p: any) => p.code === code)?.id;
  
  const menus = await dataSource.query(`SELECT id, label, company_id FROM menus`);
  
  const addMp = async (menuId: number, code: string) => {
    const pId = getPermId(code);
    if (!pId) return;
    const exists = await dataSource.query(`SELECT id FROM menu_permissions WHERE menu_id = $1 AND permission_id = $2`, [menuId, pId]);
    if (exists.length === 0) {
      console.log(`Adding ${code} to menu ${menuId}`);
      await dataSource.query(`INSERT INTO menu_permissions (menu_id, permission_id) VALUES ($1, $2)`, [menuId, pId]);
    }
  };
  
  for (const m of menus) {
    if (m.label === 'Dashboard' || m.label === 'Reportes') await addMp(m.id, 'dashboard.view');
    if (m.label === 'Caja' || m.label === 'Historial' || m.label === 'Facturación') await addMp(m.id, 'pos.caja');
    if (m.label === 'Mesas') await addMp(m.id, 'pos.mesas');
    if (m.label === 'Pedidos') await addMp(m.id, 'pos.pedidos');
    if (m.label === 'Cocina') await addMp(m.id, 'pos.cocina');
    
    if (m.label === 'Productos' || m.label === 'Categorías' || m.label === 'Clientes') await addMp(m.id, 'inventory.view');
    
    if (m.label === 'Usuarios') await addMp(m.id, 'users.manage');
    if (m.label === 'Roles') await addMp(m.id, 'roles.manage');
  }
  
  console.log('Fixed menu permissions!');
  await dataSource.destroy();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
