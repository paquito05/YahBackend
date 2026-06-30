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
  // Find all "Punto de Venta" submenus
  const pvMenus = await ds.query("SELECT * FROM menus WHERE label = 'Punto de Venta' AND type = 'submenu'");
  
  for (const pv of pvMenus) {
    const companyId = pv.company_id;
    const parentId = pv.id;
    
    // Check if pos-cocina already exists for this parent
    const exists = await ds.query("SELECT * FROM menus WHERE path = '/admin/pos-cocina' AND parent_id = $1", [parentId]);
    if (exists.length === 0) {
      await ds.query(`
        INSERT INTO menus (label, icon, path, parent_id, company_id, "order", is_active, type)
        VALUES ('Cocina', 'bell', '/admin/pos-cocina', $1, $2, 4, true, 'menu')
      `, [parentId, companyId]);
      console.log(`Inserted pos-cocina for company ${companyId}`);
    } else {
      console.log(`pos-cocina already exists for company ${companyId}`);
    }
  }

  process.exit(0);
}
run().catch(console.error);
