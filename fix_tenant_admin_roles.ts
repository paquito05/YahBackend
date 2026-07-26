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
  try {
    await dataSource.initialize();
    console.log('DB connected');

    const result = await dataSource.query(`
      UPDATE roles 
      SET is_system = true 
      WHERE name = 'Tenant Admin'
    `);
    
    console.log(`Roles updated: ${result[1]}`);

  } catch (err) {
    console.error(err);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

run();
