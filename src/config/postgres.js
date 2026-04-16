const { Pool } = require('pg');

const getPoolConfig = () => {
  if (process.env.DATABASE_URL || process.env.POSTGRES_URI) {
    return {
      connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URI,
      ssl: {
        rejectUnauthorized: false
      }
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT || 5432),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB
  };
};

const pool = new Pool(getPoolConfig());

const testPostgresConnection = async () => {
  await pool.query('SELECT 1');
  console.log('PostgreSQL connected');
};

module.exports = {
  pool,
  testPostgresConnection
};
