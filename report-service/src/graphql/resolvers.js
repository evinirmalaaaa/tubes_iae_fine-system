const { getPool } = require("../db");

const resolvers = {
  Query: {
    getMonthlyStats: async () => {
      const pool = getPool(); // Mengarah ke report_db
      try {
        // Kita menarik data agregat dari payment_db melalui network Docker
        // Jika setup DB kamu mengizinkan cross-database query:
        const [rows] = await pool.query(`
          SELECT 
            DATE_FORMAT(createdAt, '%b') as bulan, 
            SUM(jumlah) as totalDenda,
            SUM(CASE WHEN status = 'SUCCESS' OR status = 'LUNAS' THEN jumlah ELSE 0 END) as totalLunas
          FROM payment_db.payments 
          GROUP BY bulan 
          ORDER BY createdAt ASC
        `);

        // Jika database kosong, berikan data dummy agar grafik tidak hilang saat demo
        if (rows.length === 0) {
          return [
            { bulan: 'JAN', totalDenda: 0, totalLunas: 0 }
          ];
        }

        return rows.map(row => ({
          bulan: row.bulan.toUpperCase(),
          totalDenda: Number(row.totalDenda || 0),
          totalLunas: Number(row.totalLunas || 0)
        }));
      } catch (error) {
        console.error("Error fetching monthly stats:", error);
        return [];
      }
    },

    getDashboardSummary: async () => {
      const pool = getPool();
      try {
        // 1. Ambil total denda yang dibayar hari ini dari payment_db
        const [paidRows] = await pool.query(`
          SELECT SUM(jumlah) as total FROM payment_db.payments 
          WHERE DATE(createdAt) = CURDATE() AND (status = 'SUCCESS' OR status = 'LUNAS')
        `);

        // 2. Ambil total denda yang BELUM dibayar (dari fine_db jika ada tabel fines di sana)
        // Sebagai simulasi yang aman, kita ambil data dari tabel payments yang statusnya PENDING
        const [unpaidRows] = await pool.query(`
          SELECT SUM(jumlah) as total, COUNT(*) as count FROM payment_db.payments 
          WHERE status != 'SUCCESS' AND status != 'LUNAS'
        `);

        const paidToday = Number(paidRows[0].total || 0);
        const unpaidAmount = Number(unpaidRows[0].total || 0);
        const totalActiveFines = Number(unpaidRows[0].count || 0);

        return {
          totalActiveFines: totalActiveFines || 0,
          unpaidAmount: unpaidAmount || 0,
          paidToday: paidToday || 0,
          averageFine: totalActiveFines > 0 ? Math.round(unpaidAmount / totalActiveFines) : 0
        };
      } catch (error) {
        console.error("Error fetching summary stats:", error);
        return {
          totalActiveFines: 0,
          unpaidAmount: 0,
          paidToday: 0,
          averageFine: 0
        };
      }
    }
  }
};

module.exports = { resolvers };