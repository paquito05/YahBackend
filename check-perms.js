const { DataSource } = require('typeorm');
const path = require('path');

// I don't need TypeORM to just query postgres! I can use pg!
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
    
    // Check if pos.historial is in permissions
    const resPerms = await client.query(`SELECT id, code FROM permissions WHERE code IN ('pos.historial', 'pos.reportes', 'pos.facturacion')`);
    console.log("Permissions:", resPerms.rows);

    // Check Tenant Admin role for NUEVAEMPRESA (I don't know company_id, so I'll just check by name)
    const resRole = await client.query(`
      SELECT r.id, r.company_id, c.name as company_name
      FROM roles r
      JOIN companies c ON c.id = r.company_id
      WHERE r.name = 'Tenant Admin'
    `);
    console.log("Tenant Admin Roles:", resRole.rows);

    if (resRole.rows.length > 0) {
       for (const role of resRole.rows) {
          const resRp = await client.query(`
             SELECT p.code
             FROM role_permissions rp
             JOIN permissions p ON p.id = rp.permission_id
             WHERE rp.role_id = $1
          `, [role.id]);
          console.log(`Role ${role.id} (${role.company_name}) has perms:`, resRp.rows.map(r => r.code));
       }
    }

  } catch(e) {
    console.error("DB error", e.message);
  } finally {
    await client.end();
  }
}

test();
