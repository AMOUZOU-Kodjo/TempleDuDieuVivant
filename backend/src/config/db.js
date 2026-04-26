import pg from 'pg';
const { Pool } = pg;

export const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  // On force le SSL à false de manière absolue
  ssl: false 
});

export const query = (text, params = []) => pool.query(text, params);