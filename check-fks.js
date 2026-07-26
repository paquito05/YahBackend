const { Client } = require('pg');

async function test() {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'auth_platform',
    password: 'postgres',
    port: 5432,
  });

  try {
    await client.connect();
    
    // Instead of figuring out the perfect delete order manually, 
    // let's just get the list of tables referencing companies and clean them.
    const tables = await client.query(`
      SELECT
          tc.table_name, 
          kcu.column_name, 
          ccu.table_name AS foreign_table_name,
          ccu.column_name AS foreign_column_name 
      FROM 
          information_schema.table_constraints AS tc 
          JOIN information_schema.key_column_usage AS kcu
            ON tc.constraint_name = kcu.constraint_name
            AND tc.table_schema = kcu.table_schema
          JOIN information_schema.constraint_column_usage AS ccu
            ON ccu.constraint_name = tc.constraint_name
            AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY' AND ccu.table_name = 'companies';
    `);
    console.log("Tables referencing companies:", [...new Set(tables.rows.map(r => r.table_name))]);
    
    // Also check tables referencing products, tables referencing sales, etc.
    // If it's a test db, maybe it's easier to just recreate the DB?
    // The user said "limpia todas las empresas menos las del superadmin ... ademas limpia los datos correspondientes"

  } catch(e) {
    console.error("DB error", e.message);
  } finally {
    await client.end();
  }
}

test();
