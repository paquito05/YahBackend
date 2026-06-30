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
  
  const permissionsToInsert = [
    { code: 'pos.pedidos', name: 'Pedidos', description: 'Gestionar pedidos (delivery, recojo)', module: 'Punto de Venta' },
    { code: 'pos.cocina', name: 'Cocina', description: 'Pantalla de preparación', module: 'Punto de Venta' },
  ];

  for (const p of permissionsToInsert) {
    const existing = await ds.query("SELECT id FROM permissions WHERE code = $1", [p.code]);
    let permId;
    if (existing.length === 0) {
      const result = await ds.query(
        "INSERT INTO permissions (code, name, description) VALUES ($1, $2, $3) RETURNING id",
        [p.code, p.name, p.description]
      );
      permId = result[0].id;
      console.log(`Inserted permission: ${p.code} with ID ${permId}`);
    } else {
      permId = existing[0].id;
      console.log(`Permission ${p.code} already exists with ID ${permId}`);
    }

    // Assign to Tenant Admin (role 2)
    const roleAssigned = await ds.query("SELECT * FROM role_permissions WHERE role_id = 2 AND permission_id = $1", [permId]);
    if (roleAssigned.length === 0) {
      await ds.query("INSERT INTO role_permissions (role_id, permission_id) VALUES (2, $1)", [permId]);
      console.log(`Assigned ${p.code} to Tenant Admin (role 2)`);
    }

    // Assign to SaaS Super Admin (role 1)
    const saasAssigned = await ds.query("SELECT * FROM role_permissions WHERE role_id = 1 AND permission_id = $1", [permId]);
    if (saasAssigned.length === 0) {
      await ds.query("INSERT INTO role_permissions (role_id, permission_id) VALUES (1, $1)", [permId]);
      console.log(`Assigned ${p.code} to SaaS Admin (role 1)`);
    }
  }

  process.exit(0);
}
run().catch(console.error);
