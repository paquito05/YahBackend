const { DataSource } = require('typeorm');
const ds = new DataSource({ type: 'postgres', host: 'localhost', port: 5432, username: 'postgres', password: 'postgres', database: 'auth_platform' });
async function run() {
  await ds.initialize();
  const res = await ds.query('SELECT id, label, company_id, parent_id FROM menus');
  console.log(res);
  const comps = await ds.query('SELECT id, name FROM companies');
  console.log(comps);
  process.exit(0);
}
run().catch(console.error);
