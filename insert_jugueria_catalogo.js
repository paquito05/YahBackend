const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'postgres',
  database: 'auth_platform',
});

const data = {
  categories: [
    { name: 'Sándwiches Clásicos', slug: 'sandwiches-clasicos' },
    { name: 'Acompañantes', slug: 'acompanantes' },
    { name: 'Ensaladas', slug: 'ensaladas' },
    { name: 'Adicional', slug: 'adicional' },
    { name: 'Tríples o Abocados', slug: 'triples-abocados' },
    { name: 'Combitos', slug: 'combitos' },
    { name: 'Helados', slug: 'helados' },
    { name: 'Jugos Clásicos', slug: 'jugos-clasicos' },
    { name: 'Batidos', slug: 'batidos' },
    { name: 'Dúos Jugos Mixtos', slug: 'duos-jugos-mixtos' },
    { name: 'Bebidas Calientes', slug: 'bebidas-calientes' },
  ],

  products: {
    'Sándwiches Clásicos': [
      { name: 'Pollo', price: 4.0 },
      { name: 'Pollo + Palta', price: 4.0 },
      { name: 'Huevo + Plátano Frito', price: 4.0 },
      { name: 'Chorizo + Papas al hilo', price: 4.0 },
      { name: 'Hot Dog + Papas al hilo', price: 4.0 },
      { name: 'Queso + Plátano', price: 4.0 },
      { name: 'Palta', price: 2.0 },
      { name: 'Puro Queso', price: 3.0 },
      { name: 'Mermelada', price: 2.0 },
      { name: 'Mantequilla', price: 2.0 },
      { name: 'Jamón', price: 2.0 },
      { name: 'Tortilla de Pollo', price: 4.0 },
      { name: 'Tortilla de Chorizo', price: 4.0 },
      { name: 'Tortilla de Hot Dog', price: 4.0 },
    ],
    'Acompañantes': [
      { name: 'Tequeños Mixtos (07 unidades)', description: 'Rellenos de jamón y queso.', price: 10.0 },
      { name: 'Tamalitos', price: 1.5 },
      { name: 'Humitas', price: 2.0 },
      { name: 'Tostadas con Mantequilla (04 unidades)', price: 4.0 },
      { name: 'Queque', price: 2.0 },
    ],
    'Ensaladas': [
      { name: 'Clásica', price: 10.0 },
      { name: 'Especial', price: 12.0 },
    ],
    'Adicional': [{ name: '01 bola de helado', price: 2.0 }],
    'Tríples o Abocados': [
      { name: 'Pobre', description: 'Huevo frito, plátano frito, jamón y queso.', price: 12.0 },
      { name: 'Hawaiano', description: 'Pollo, piña, queso y jamón.', price: 10.0 },
      { name: 'Tropical', description: 'Pollo, jamón, queso y durazno.', price: 10.0 },
      { name: 'Clásico', description: 'Pollo, palta y huevo frito.', price: 12.0 },
      { name: 'Saludable', description: 'Pollo, palta, tomate y huevo sancochado.', price: 12.0 },
    ],
    'Combitos': [
      { name: 'Combito 1', description: '01 humita, huevo revuelto, plátano frito y una taza de café.', price: 8.0 },
      { name: 'Combito 2', description: '01 tamalito, huevo revuelto con jamón y un vaso de papaya.', price: 8.0 },
      { name: 'Combito 3', description: '02 tostadas, palta, huevo revuelto y piña.', price: 8.0 },
      { name: 'Combito 4', description: '05 patacones, cecina, salsa de palta y vaso de maracuyá.', price: 12.0 },
      { name: 'Combito 5', description: 'Plátanos fritos, queso rayado y una taza de milo.', price: 8.0 },
    ],
    'Helados': [
      { name: '01 Bolita', price: 3.0 },
      { name: '02 Bolas + Topping', price: 7.0 },
      { name: 'Banana Split', price: 13.0 },
      { name: 'Copa Tropical', price: 12.0 },
    ],
    'Jugos Clásicos': [
      { name: 'Piña', price: 6.0 },
      { name: 'Manzana', price: 6.0 },
      { name: 'Melón', price: 6.0 },
      { name: 'Papaya', price: 5.0 },
      { name: 'Surtido', price: 5.0 },
    ],
    'Batidos': [
      { name: 'Surtido', price: 6.0 },
      { name: 'Fresa', price: 10.0 },
      { name: 'Lúcuma', price: 12.0 },
      { name: 'Arándano', price: 14.0 },
      { name: 'Mango', price: 9.0 },
      { name: 'Plátano', price: 7.0 },
      { name: 'Especial', price: 10.0 },
      { name: 'Banana Proteica', price: 10.0 },
      { name: 'Energético', price: 9.0 },
      { name: 'Fresalú', price: 11.0 },
      { name: 'Durazno', price: 12.0 },
      { name: 'Papaya', price: 7.0 },
    ],
    'Dúos Jugos Mixtos': [
      { name: 'Manzana / Lúcuma', price: 7.0 },
      { name: 'Piña / Naranja', price: 10.0 },
      { name: 'Maracumango', price: 8.0 },
      { name: 'Fresa / Piña', price: 9.0 },
      { name: 'Maracuyá / Piña', price: 8.0 },
      { name: 'Melón / Papaya', price: 7.0 },
      { name: 'Manzana / Piña', price: 6.0 },
      { name: 'Mango / Piña', price: 8.0 },
    ],
    'Bebidas Calientes': [
      { name: 'Chocolate caliente', price: 5.0 },
      { name: 'Chocolate / leche', price: 6.0 },
      { name: 'Café', price: 4.0 },
      { name: 'Café con leche', price: 5.0 },
      { name: 'Infusiones: Anís, Manzanilla, Hierba luisa', price: 3.0 },
      { name: 'Milo con leche', price: 6.0 },
    ],
  },
};

async function main() {
  const client = await pool.connect();
  try {
    const comp = await client.query(
      `SELECT id, name FROM companies WHERE LOWER(name) = LOWER($1) OR id = $2 LIMIT 1`,
      ['JUGUERÍA SINAÍ', 4],
    );
    if (comp.rowCount === 0) {
      console.error('Empresa "JUGUERÍA SINAÍ" no encontrada. Abortando (no se inserta ninguna empresa).');
      return;
    }
    const companyId = comp.rows[0].id;
    console.log('Usando empresa existente #' + companyId + ': ' + comp.rows[0].name);

    const existing = await client.query(
      `SELECT COUNT(*)::int AS n FROM categories WHERE "companyId" = $1`,
      [companyId],
    );
    if (existing.rows[0].n > 0) {
      console.error(`La empresa #${companyId} ya tiene ${existing.rows[0].n} categorías. Abortando para no duplicar.`);
      return;
    }

    await client.query('BEGIN');

    let totalProducts = 0;
    for (const cat of data.categories) {
      const catInsert = await client.query(
        `INSERT INTO categories ("companyId", name, slug, "isActive", description)
         VALUES ($1, $2, $3, true, '') RETURNING id`,
        [companyId, cat.name, cat.slug + '-' + companyId],
      );
      const catId = catInsert.rows[0].id;
      console.log(`  Categoría creada #${catId}: ${cat.name}`);

      const products = data.products[cat.name] || [];
      for (const prod of products) {
        const slug =
          prod.name.toLowerCase().replace(/ /g, '-').replace(/\//g, '') + '-' + cat.slug + '-' + companyId;
        await client.query(
          `INSERT INTO products ("companyId", "categoryId", name, slug, description, price, stock, is_active)
           VALUES ($1, $2, $3, $4, $5, $6, $7, true)`,
          [companyId, catId, prod.name, slug, prod.description || '', prod.price, 999],
        );
        totalProducts++;
      }
    }

    await client.query('COMMIT');
    console.log('Completado: ' + data.categories.length + ' categorías y ' + totalProducts + ' productos insertados.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();