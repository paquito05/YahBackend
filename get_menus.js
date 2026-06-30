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
  // Get POS parent menu
  const menus = await ds.query('SELECT * FROM menus WHERE id = 20 OR id = 6');
  console.log(menus);
  
  // Also list all menus for company 9
  const menus9 = await ds.query('SELECT * FROM menus WHERE company_id = 9');
  console.log("Company 9 Menus:", menus9);
  
  process.exit(0);
}
run().catch(console.error);
