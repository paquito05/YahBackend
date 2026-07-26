const { DataSource } = require('typeorm');
const ds = new DataSource({ type: 'postgres', host: 'localhost', port: 5432, username: 'postgres', password: 'postgres', database: 'auth_platform' });
async function run() {
  await ds.initialize();
  const res = await ds.query('SELECT id, label, type, company_id, parent_id FROM menus WHERE company_id = 1');
  console.log(JSON.stringify(res, null, 2));
  process.exit(0);
}
run().catch(console.error);
