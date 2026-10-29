const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'postgres',
  database: 'auth_platform',
});

(async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Crear el permiso si no existe
    const permRes = await client.query(`SELECT * FROM permissions WHERE code = 'pos.comprobante'`);
    let permId;
    if (permRes.rowCount === 0) {
      const ins = await client.query(
        `INSERT INTO permissions (code, name, description)
         VALUES ($1, $2, $3) RETURNING id`,
        ['pos.comprobante', 'Comprobantes', 'Ver e imprimir comprobantes de pago'],
      );
      permId = ins.rows[0].id;
      console.log(`Permiso pos.comprobante creado (id ${permId})`);
    } else {
      permId = permRes.rows[0].id;
      console.log(`Permiso pos.comprobante ya existía (id ${permId})`);
    }

    // 2. Roles objetivo: con pos.historial, o is_system, o el rol 1 (superadmin)
    const targetRoles = new Set();

    const histRes = await client.query(`SELECT id FROM permissions WHERE code = 'pos.historial'`);
    if (histRes.rowCount) {
      const histId = histRes.rows[0].id;
      const links = await client.query(`SELECT DISTINCT role_id FROM role_permissions WHERE permission_id = $1`, [histId]);
      for (const r of links.rows) targetRoles.add(r.role_id);
    }

    const sysRes = await client.query(`SELECT id FROM roles WHERE is_system = true`);
    for (const r of sysRes.rows) targetRoles.add(r.role_id);

    targetRoles.add(1);

    // 3. Enlazar rol-permiso (idempotente)
    const validRoles = [...targetRoles].filter((r) => Number.isFinite(Number(r)) && Number(r) > 0);
    console.log('Roles objetivo (raw):', JSON.stringify([...targetRoles]));

    let added = 0;
    for (const roleId of validRoles) {
      const check = await client.query(
        `SELECT 1 FROM role_permissions WHERE role_id = $1 AND permission_id = $2`,
        [Number(roleId), permId],
      );
      if (check.rowCount === 0) {
        await client.query(`INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)`, [Number(roleId), permId]);
        added++;
      }
    }

    console.log(`Roles válidos: ${validRoles.length} | enlaces nuevos: ${added}`);
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Error:', e);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
})();