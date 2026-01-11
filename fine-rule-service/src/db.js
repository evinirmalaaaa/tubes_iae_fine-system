// fine-rule-service/src/db.js
const mysql = require("mysql2/promise");

let pool;

/**
 * Mengambil koneksi pool ke MySQL.
 * Secara default diarahkan ke 'rule_db' agar sesuai dengan struktur tabel fine_rules.
 */
function getPool() {
  if (!pool) {
    // REVISI: Mengubah default dari 'fine_db' ke 'rule_db' agar sinkron dengan error
    const dbName = process.env.DB_NAME || "rule_db"; 

    pool = mysql.createPool({
      // Host menggunakan nama service di docker-compose
      host: process.env.DB_HOST || "fine-db", 
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "root",
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      // Penting agar tidak ada error timeout saat demo
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    });
  }
  return pool;
}

/**
 * Fungsi untuk mengetes koneksi saat server baru dinyalakan.
 * Membantu memastikan tabel fine_rules bisa diakses.
 */
async function testDbConnection() {
  try {
    const p = getPool();
    const [rows] = await p.query("SELECT DATABASE() AS db, NOW() AS now");
    console.log("✅ MySQL Rule Service connected to database:", rows[0].db);
  } catch (err) {
    console.error("❌ MySQL Rule Service Connection Failed:", err.message);
    // Jika tabel belum ada, pesan error ini akan muncul di log Docker
  }
}

module.exports = { getPool, testDbConnection };