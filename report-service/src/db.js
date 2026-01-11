const mysql = require("mysql2/promise");

let pool;

const getPool = () => {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || "report-db",
      user: "root",
      password: process.env.DB_PASSWORD || "password", // Sesuaikan dengan .env
      database: process.env.DB_NAME || "report_db",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return pool;
};

module.exports = { getPool };