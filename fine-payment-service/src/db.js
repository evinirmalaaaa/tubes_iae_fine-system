// fine-payment-service/src/db.js
const mysql = require("mysql2/promise");

let pool;

function getPool() {
  if (!pool) {
    const dbName = process.env.DB_NAME || "payment_db";

    pool = mysql.createPool({
      host: process.env.DB_HOST || "mysql",
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "root",
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return pool;
}

module.exports = { getPool };
