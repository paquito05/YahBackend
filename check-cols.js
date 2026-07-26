const { Client } = require('pg');
async function test() {
  const client = new Client({ user: 'postgres', host: 'localhost', database: 'auth_platform', password: 'postgres', port: 5432 });
  try {
    await client.connect();
    
    // Check what the column is named in cash
    const cols = await client.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'cash'`);
    console.log("Columns:", cols.rows.map(r => r.column_name));

  } catch(e) {} finally { await client.end(); }
}
test();
