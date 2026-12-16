import mysql from 'mysql2/promise';
import { config } from './env.js';

// One shared connection pool for the whole application
export const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  database: config.db.name,
  user: config.db.user,
  password: config.db.password,
  connectionLimit: config.db.connectionLimit,
  charset: 'utf8mb4',
  decimalNumbers: true, // DECIMAL columns arrive as numbers instead of strings
  timezone: 'Z', // dates are read and written as UTC
});

// Every new connection works in UTC, so CURRENT_TIMESTAMP values are UTC too
pool.on('connection', (connection) => {
  connection.query("SET time_zone = '+00:00'");
});

export async function pingDb() {
  await pool.query('SELECT 1');
}

export async function inTransaction(work) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
