import { DataSource } from 'typeorm';

const dataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'postgres',
  database: 'auth_platform',
  synchronize: false,
});

async function run() {
  await dataSource.initialize();
  
  const permissions = [
    { code: 'inventory.view', name: 'Ver Catálogo', description: 'Ver productos', module: 'Catálogo' },
    { code: 'inventory.manage', name: 'Gestionar Catálogo', description: 'Crear productos, categorías', module: 'Catálogo' },
    { code: 'users.manage', name: 'Gestionar Usuarios', description: 'Administrar personal', module: 'Configuración' },
    { code: 'roles.manage', name: 'Gestionar Roles', description: 'Administrar roles', module: 'Configuración' },
  ];
  
  for (const perm of permissions) {
    const exists = await dataSource.query(`SELECT id FROM permissions WHERE code = $1`, [perm.code]);
    if (exists.length === 0) {
      console.log(`Inserting ${perm.code}`);
      await dataSource.query(`INSERT INTO permissions (code, name, description, module) VALUES ($1, $2, $3, $4)`, [perm.code, perm.name, perm.description, perm.module]);
    }
  }
  
  console.log('Done!');
  await dataSource.destroy();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
