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
    
    const menus = await client.query(`SELECT id, label, type, is_active, parent_id FROM menus WHERE company_id = 14`);
    console.log("Menus:", menus.rows);

    const menuIds = menus.rows.map(m => m.id);
    if (menuIds.length > 0) {
      const perms = await client.query(`
        SELECT mp.menu_id, p.code
        FROM menu_permissions mp
        JOIN permissions p ON p.id = mp.permission_id
        WHERE mp.menu_id = ANY($1)
      `, [menuIds]);
      console.log("Menu Permissions:", perms.rows);
    }

  } catch(e) {
    console.error("DB error", e.message);
  } finally {
    await client.end();
  }
}

test();
