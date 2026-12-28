const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3307', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mega0905',
  database: process.env.DB_NAME || 'internship_portal',
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  multipleStatements: true,
  dateStrings: true
};

const pool = mysql.createPool(dbConfig);

// Helper function to test DB connectivity
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log(`[DB] Successfully connected to MySQL database: ${dbConfig.database} at ${dbConfig.host}:${dbConfig.port}`);
    connection.release();
    return true;
  } catch (error) {
    console.error(`[DB Error] Unable to connect to MySQL (${dbConfig.host}:${dbConfig.port}):`, error.message);
    return false;
  }
}

module.exports = {
  pool,
  testConnection,
  dbConfig
};
