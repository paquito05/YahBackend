const { DataSource } = require('typeorm');
const ds = new DataSource({ type: 'postgres', host: 'localhost', port: 5432, username: 'postgres', password: 'postgres', database: 'auth_platform' });
async function run() {
  await ds.initialize();
  const res = await ds.query('SELECT id, label, company_id, parent_id FROM menus WHERE label IN (''Autorización'', ''Autorizacion'', ''Reportes'', ''Super Dashboard'')');
  console.log(JSON.stringify(res, null, 2));
  process.exit(0);
}
run().catch(console.error);
