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

  // Find all JUGUERÍA SINAÍ companies
  const companies = await ds.query("SELECT id FROM companies WHERE name = 'JUGUERÍA SINAÍ' ORDER BY id ASC");
  
  if (companies.length <= 1) {
    console.log('Only one or zero found, nothing to delete');
    process.exit(0);
  }

  // Keep the last one
  const keepId = companies[companies.length - 1].id;
  const deleteIds = companies.slice(0, companies.length - 1).map(c => c.id);

  console.log('Keeping ID:', keepId);
  console.log('Deleting IDs:', deleteIds);

  for (const id of deleteIds) {
    // Delete products first
    await ds.query("DELETE FROM products WHERE \"companyId\" = $1", [id]);
    // Delete categories
    await ds.query("DELETE FROM categories WHERE \"companyId\" = $1", [id]);
    // Delete company
    await ds.query("DELETE FROM companies WHERE id = $1", [id]);
  }

  console.log('Cleanup complete');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
