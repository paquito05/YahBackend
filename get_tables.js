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
  const tables = await ds.query('SELECT * FROM "table" WHERE "companyId" = 9');
  console.log(tables);
  process.exit(0);
}
run().catch(console.error);
