const { getPool } = require("../db");
const { checkPeminjamanStatus } = require("../../services/libraryService");

function mapFine(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    peminjamanId: row.peminjamanId || "",
    memberId: row.memberId || "",
    mahasiswa: row.mahasiswa || "Tidak Ada Nama",
    nim: row.nim || row.memberId || "",
    buku: row.buku || "Tidak Ada Judul",
    jumlahDenda: Number(row.jumlahDenda || 0),
    alasan: row.alasan || "",
    status: row.status || "UNPAID",
    tanggalDibuat: row.tanggalDibuat ? new Date(row.tanggalDibuat).toISOString() : new Date().toISOString(),
  };
}

const resolvers = {
  Query: {
    getAllFines: async () => {
      try {
        const pool = getPool();
        const [rows] = await pool.query("SELECT * FROM fines ORDER BY tanggalDibuat DESC");
        
        // PASTIKAN: Jika rows null/undefined/bukan array, kirim []
        if (!rows || !Array.isArray(rows)) {
          return [];
        }
        
        return rows.map(mapFine);
      } catch (err) {
        console.error("[FineService] Error Query DB:", err.message);
        // JANGAN return null, return array kosong agar GraphQL tidak marah
        return [];
      }
    },
    checkPartnerConnection: async (_, { memberId }) => {
      try {
        const libraryData = await checkPeminjamanStatus(memberId);
        return libraryData ? "CONNECTED - Partner Online" : "OFFLINE - Partner Unreachable";
      } catch (err) {
        return "ERROR - " + err.message;
      }
    }
  },

  Mutation: {
    deleteFine: async (_, { id }) => {
      try {
        const pool = getPool();
        const [result] = await pool.execute("DELETE FROM fines WHERE id = ?", [id]);
        return result.affectedRows > 0;
      } catch (err) {
        console.error("Gagal hapus:", err.message);
        return false;
      }
    },

    createFine: async (_, { peminjamanId, memberId, hariTerlambat }) => {
      try {
        const pool = getPool();

        // 1. Cek Duplikasi
        const [exist] = await pool.query("SELECT * FROM fines WHERE peminjamanId = ?", [peminjamanId]);
        if (exist && exist.length > 0) return mapFine(exist[0]);

        // 2. Tarik data dari partner (link Ngrok teman)
        let libraryData = await checkPeminjamanStatus(peminjamanId);
        
        // 3. Logika Fallback & Denda Minimal
        let finalHari = libraryData ? (libraryData.hariTerlambat || 1) : (hariTerlambat || 1);
        const finalMemberId = libraryData?.memberId || memberId || "MEM-UNKNOWN";
        const finalMahasiswa = libraryData?.mahasiswa || "Mahasiswa Teridentifikasi";
        const finalBuku = libraryData?.buku || "Buku Teridentifikasi";

        const total = finalHari * 5000;
        const alasan = `Keterlambatan ${finalHari} hari (Integrasi Partner)`;

        // 4. Insert
        const [result] = await pool.execute(
          `INSERT INTO fines (peminjamanId, memberId, mahasiswa, buku, jumlahDenda, alasan, status) 
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [peminjamanId, finalMemberId, finalMahasiswa, finalBuku, total, alasan, "UNPAID"]
        );

        const [newRow] = await pool.query("SELECT * FROM fines WHERE id = ?", [result.insertId]);
        return mapFine(newRow[0]);
      } catch (err) {
        console.error("Create Gagal:", err.message);
        throw new Error("Gagal membuat denda: " + err.message);
      }
    },
  },
};

module.exports = { resolvers };