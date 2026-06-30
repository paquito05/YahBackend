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
  try {
    // Try to insert a table exactly like the service does
    const res = await ds.query(`
      INSERT INTO "table" ("number", "state", "capacity", "isActive", "companyId")
      VALUES ('MESA-TEST', 'available', 4, true, 9)
    `);
    console.log("Success:", res);
  } catch (err) {
    console.error("DB Error:", err);
  }
  process.exit(0);
}
run().catch(console.error);
