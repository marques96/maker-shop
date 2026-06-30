// Inicializa o banco: cria as tabelas (schema.sql) e insere os dados (seed.sql).
// Uso: npm run init-db
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  const schema = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  const seed = fs.readFileSync(path.join(__dirname, '..', 'db', 'seed.sql'), 'utf8');

  console.log('→ Criando banco e tabelas...');
  await connection.query(schema);

  console.log('→ Inserindo dados iniciais (catálogo)...');
  await connection.query(seed);

  console.log('✓ Banco inicializado com sucesso.');
  await connection.end();
}

run().catch((err) => {
  console.error('✗ Falha ao inicializar o banco:', err.message);
  process.exit(1);
});
