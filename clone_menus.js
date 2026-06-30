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

  const companyId = 9; // Juguería Sinaí

  // Menus of company 2
  const sourceCompanyId = 2;

  // Clone top-level menus
  const topLevelMenus = await ds.query('SELECT * FROM menus WHERE company_id = $1 AND parent_id IS NULL ORDER BY "order" ASC', [sourceCompanyId]);

  for (const tMenu of topLevelMenus) {
    const res = await ds.query(
      `INSERT INTO menus (label, icon, path, company_id, "order", is_active, type) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [tMenu.label, tMenu.icon, tMenu.path, companyId, tMenu.order, tMenu.is_active, tMenu.type]
    );
    const newParentId = res[0].id;

    // Clone submenus
    const subMenus = await ds.query('SELECT * FROM menus WHERE company_id = $1 AND parent_id = $2 ORDER BY "order" ASC', [sourceCompanyId, tMenu.id]);

    for (const sMenu of subMenus) {
      await ds.query(
        `INSERT INTO menus (label, icon, path, parent_id, company_id, "order", is_active, type) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [sMenu.label, sMenu.icon, sMenu.path, newParentId, companyId, sMenu.order, sMenu.is_active, sMenu.type]
      );
    }
  }

  // Also need to clone roles?
  // Let's see if roles need cloning too! 
  // We can just clone menus for now. Wait, if there are no roles, the user can't login or access menus?
  // The user accesses as a Super Admin, so they have permissions to see all menus if they are active!
  console.log('Menus cloned successfully');
  process.exit(0);
}

run().catch(console.error);
