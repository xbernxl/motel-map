const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'xbernxl',
  password: process.env.DB_PASSWORD || 'xBn8#k2!p',
  database: process.env.DB_DATABASE || 'motel_map',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log(`[DB] Conectado exitosamente a MariaDB (${dbConfig.database}@${dbConfig.host}:${dbConfig.port})`);
    connection.release();
  } catch (err) {
    console.error('[DB] Error conectando a MariaDB:', err.message);
  }
}

testConnection();

module.exports = pool;
