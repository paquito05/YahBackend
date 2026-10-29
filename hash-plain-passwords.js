#!/usr/bin/env node
/**
 * Migra contraseñas en TEXTO PLANO a bcrypt en la tabla `users`.
 *
 * Requiere ejecutarse desde la carpeta del backend (donde está node_modules):
 *   cd C:\Users\SAMUEL\Desktop\Yah\Yah\YahBack\yah-back
 *
 * Uso:
 *   node hash-plain-passwords.js                     -> DRY RUN (solo muestra, no cambia nada)
 *   node hash-plain-passwords.js --apply             -> aplica los cambios
 *   node hash-plain-passwords.js --apply --email=admin@empresa.com
 *   node hash-plain-passwords.js --apply --rounds=12
 *   node hash-plain-passwords.js --help
 *
 * Lee la conexión de .env (DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME).
 */

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const { Client } = require('pg');

const BCRYPT_HASH_RE = /^\$2[abxy]\$\d{2}\$[./A-Za-z0-9]{53}$/;
const OTHER_HASH_RE = /^\$(argon2|scrypt|pbkdf2)/i;

function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;

  for (const rawLine of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eq = line.indexOf('=');
    if (eq === -1) continue;

    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');

    if (!(key in process.env)) process.env[key] = value;
  }
}

function parseArgs(argv) {
  const emailArg = argv.find((a) => a.startsWith('--email='));
  const roundsArg = argv.find((a) => a.startsWith('--rounds='));
  const rounds = roundsArg ? Number(roundsArg.split('=')[1]) : 10;

  return {
    help: argv.includes('--help') || argv.includes('-h'),
    apply: argv.includes('--apply'),
    email: emailArg ? emailArg.split('=').slice(1).join('=').trim() : null,
    rounds: Number.isFinite(rounds) && rounds >= 4 && rounds <= 15 ? rounds : 10,
  };
}

function looksHashed(value) {
  return BCRYPT_HASH_RE.test(value) || OTHER_HASH_RE.test(value);
}

function maskEmail(email) {
  const [user, domain] = String(email).split('@');
  if (!domain) return String(email);
  const visible = user.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(user.length - 2, 1))}@${domain}`;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.help) {
    console.log(`
  Migra contraseñas en texto plano a bcrypt (tabla users, columna password_hash)

    node hash-plain-passwords.js                 DRY RUN: solo muestra el reporte
    node hash-plain-passwords.js --apply         Hashea y guarda los cambios
    node hash-plain-passwords.js --apply --email=usuario@empresa.com
    node hash-plain-passwords.js --apply --rounds=12

  Opciones:
    --apply          Sin esta bandera NO se modifica la base de datos.
    --email=...      Procesa solo un usuario.
    --rounds=N       Rondas de bcrypt (por defecto 10, igual que el backend).

  Nota: los usuarios con password_hash vacío/NULL no se pueden migrar
  (no hay contraseña que hashear): hay que asignarles una nueva.
`);
    return;
  }

  loadEnv();

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'postgres',
    database: process.env.DB_NAME || 'auth_platform',
  });

  console.log('\n  Conectando a PostgreSQL...');
  await client.connect();
  console.log(
    `  OK: ${process.env.DB_USER || 'postgres'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || 'auth_platform'}\n`,
  );

  const params = [];
  let where = `deleted_at IS NULL`;

  if (opts.email) {
    params.push(opts.email);
    where += ` AND lower(email) = lower($${params.length})`;
  }

  const { rows } = await client.query(
    `SELECT id, email, password_hash, is_active
       FROM users
      WHERE ${where}
      ORDER BY id ASC`,
    params,
  );

  const plain = [];
  const alreadyHashed = [];
  const noPassword = [];

  for (const row of rows) {
    const value = row.password_hash ?? '';

    if (!String(value).trim()) {
      noPassword.push(row);
    } else if (looksHashed(String(value))) {
      alreadyHashed.push(row);
    } else {
      plain.push(row);
    }
  }

  console.log(`  Usuarios revisados : ${rows.length}`);
  console.log(`  Ya hasheados (ok)  : ${alreadyHashed.length}`);
  console.log(`  En texto plano     : ${plain.length}`);
  console.log(`  Sin contraseña     : ${noPassword.length}\n`);

  if (plain.length > 0) {
    console.log('  Usuarios en texto plano:');
    for (const row of plain) {
      console.log(
        `    - id ${String(row.id).padStart(4)}  ${maskEmail(row.email)}${row.is_active ? '' : '  (inactivo)'}`,
      );
    }
    console.log('');
  }

  if (noPassword.length > 0) {
    console.log('  Usuarios SIN contraseña (hay que asignarles una nueva):');
    for (const row of noPassword) {
      console.log(`    - id ${String(row.id).padStart(4)}  ${maskEmail(row.email)}`);
    }
    console.log('');
  }

  if (plain.length === 0) {
    console.log(
      opts.apply
        ? '  Nada que migrar. Todas las contraseñas ya están hasheadas.\n'
        : '  Nada que migrar (dry run).\n',
    );
    await client.end();
    return;
  }

  if (!opts.apply) {
    console.log('  DRY RUN: no se modificó nada. Ejecuta con --apply para guardar.\n');
    await client.end();
    return;
  }

  console.log(`  Hasheando con bcrypt (${opts.rounds} rondas)...\n`);
  await client.query('BEGIN');

  try {
    for (const row of plain) {
      const hash = await bcrypt.hash(String(row.password_hash), opts.rounds);
      await client.query(
        `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
        [hash, row.id],
      );
      console.log(`    ✔ id ${row.id}  ${maskEmail(row.email)}`);
    }

    await client.query('COMMIT');
    console.log(`\n  Listo: ${plain.length} contraseña(s) migrada(s) a bcrypt.\n`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error('\n  Error:', error.message, '\n');
  process.exit(1);
});
