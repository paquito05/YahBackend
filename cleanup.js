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

    const queries = [
      `TRUNCATE TABLE "whatsapp_log" CASCADE`,
      `TRUNCATE TABLE "document" CASCADE`,
      `TRUNCATE TABLE "order_detail" CASCADE`,
      `TRUNCATE TABLE "payment" CASCADE`,
      `TRUNCATE TABLE "order" CASCADE`,
      `TRUNCATE TABLE "table" CASCADE`,
      `TRUNCATE TABLE "product_images" CASCADE`,
      `TRUNCATE TABLE "products" CASCADE`,
      `TRUNCATE TABLE "categories" CASCADE`,
      `TRUNCATE TABLE "cash" CASCADE`,
      
      `DELETE FROM menu_permissions WHERE menu_id IN (SELECT id FROM menus WHERE company_id > 1)`,
      `DELETE FROM role_permissions WHERE role_id IN (SELECT id FROM roles WHERE company_id > 1)`,
      `DELETE FROM membership_roles WHERE membership_id IN (SELECT id FROM memberships WHERE company_id > 1)`,
      `DELETE FROM memberships WHERE company_id > 1`,
      `DELETE FROM roles WHERE company_id > 1`,
      `DELETE FROM menus WHERE company_id > 1`,
      `DELETE FROM sessions WHERE company_id > 1`,
      `DELETE FROM companies WHERE id > 1`,
      
      // Delete users that don't have a membership in company 1
      `DELETE FROM users WHERE id NOT IN (SELECT user_id FROM memberships WHERE company_id = 1)`
    ];

    let pending = [...queries];
    let maxLoops = 10;
    
    while (pending.length > 0 && maxLoops > 0) {
      let nextPending = [];
      let deletedSomething = false;
      let lastErrors = {};
      for (const q of pending) {
        try {
          await client.query(q);
          console.log("Success:", q.split('WHERE')[0]);
          deletedSomething = true;
        } catch (e) {
          nextPending.push(q);
          lastErrors[q] = e.message;
        }
      }
      if (!deletedSomething) {
         console.log("Deadlock! Errors:", lastErrors);
         break;
      }
      pending = nextPending;
      maxLoops--;
    }
    
    console.log("Cleanup successful!");

  } catch(e) {
    console.error("Connection error.", e.message);
  } finally {
    await client.end();
  }
}

test();
