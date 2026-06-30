const { Client } = require('pg'); 
const c = new Client({connectionString: 'postgresql://postgres:postgres@localhost:5432/auth_platform'}); 
c.connect().then(()=>c.query('SELECT id, "companyId" FROM "order" WHERE id=68')).then(r=>console.log(r.rows)).finally(()=>c.end());
