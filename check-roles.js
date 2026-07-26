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
    
    // Dump all roles for nuevaEmpresa (company_id 14)
    const roles = await client.query(`SELECT id, name, is_system FROM roles WHERE company_id = 14`);
    console.log("Roles for nuevaEmpresa:", roles.rows);

    // Find the user 'Admin'
    const users = await client.query(`SELECT id, email, first_name FROM users WHERE first_name ILIKE '%Admin%' OR email ILIKE '%admin%'`);
    console.log("Users:", users.rows);

    // Find their memberships and roles
    if (users.rows.length > 0) {
      for (const u of users.rows) {
         const mems = await client.query(`
           SELECT m.id, m.company_id, mr.role_id, r.name as role_name
           FROM memberships m
           LEFT JOIN membership_roles mr ON mr.membership_id = m.id
           LEFT JOIN roles r ON r.id = mr.role_id
           WHERE m.user_id = $1
         `, [u.id]);
         console.log(`User ${u.id} (${u.email}) memberships:`, mems.rows);
      }
    }

  } catch(e) {
    console.error("DB error", e.message);
  } finally {
    await client.end();
  }
}

test();
