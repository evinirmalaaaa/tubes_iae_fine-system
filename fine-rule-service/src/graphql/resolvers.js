// fine-rule-service/src/graphql/resolvers.js
const { getPool } = require("../db");

/** * Map MySQL row (snake_case) -> GraphQL Object (camelCase)
 * Ini krusial agar data muncul di FE!
 */
function mapRule(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    namaAturan: row.nama_aturan || row.namaAturan || "", 
    tarifPerHari: Number(row.tarif_per_hari || row.tarifPerHari || 0),
    dendaMaksimal: row.denda_maksimal !== null ? Number(row.denda_maksimal) : null,
    aktif: Boolean(row.aktif),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
  };
}

const resolvers = {
  Query: {
    getAllRules: async () => {
      const pool = getPool();
      // Mengambil semua aturan dari database rule_db
      const [rows] = await pool.query("SELECT * FROM fine_rules ORDER BY id DESC");
      return rows.map(mapRule);
    },
    getActiveRule: async () => {
      const pool = getPool();
      // Mengambil satu aturan yang aktif untuk perhitungan denda
      const [rows] = await pool.query("SELECT * FROM fine_rules WHERE aktif = 1 LIMIT 1");
      return mapRule(rows[0]);
    }
  },

  Mutation: {
    createRule: async (_, { namaAturan, tarifPerHari, dendaMaksimal, aktif }) => {
      const pool = getPool();
      const isAktif = aktif === undefined ? 1 : (aktif ? 1 : 0);
      
      // Jika aturan baru diset AKTIF, nonaktifkan aturan lain (opsional sesuai UI kamu)
      if (isAktif === 1) {
        await pool.execute("UPDATE fine_rules SET aktif = 0");
      }
      
      const [result] = await pool.execute(
        `INSERT INTO fine_rules (nama_aturan, tarif_per_hari, denda_maksimal, aktif) 
         VALUES (?, ?, ?, ?)`,
        [namaAturan, tarifPerHari, dendaMaksimal || null, isAktif]
      );

      const [rows] = await pool.query("SELECT * FROM fine_rules WHERE id = ?", [result.insertId]);
      return mapRule(rows[0]);
    },

    // FITUR EDIT: Agar tombol 'Simpan' di modal berfungsi
    updateRule: async (_, { id, namaAturan, tarifPerHari, dendaMaksimal, aktif }) => {
      const pool = getPool();
      const isAktif = aktif === undefined ? 1 : (aktif ? 1 : 0);

      // Jika diubah jadi AKTIF, aturan lain harus NONAKTIF
      if (isAktif === 1) {
        await pool.execute("UPDATE fine_rules SET aktif = 0 WHERE id != ?", [id]);
      }

      await pool.execute(
        `UPDATE fine_rules 
         SET nama_aturan = ?, tarif_per_hari = ?, denda_maksimal = ?, aktif = ? 
         WHERE id = ?`,
        [namaAturan, tarifPerHari, dendaMaksimal || null, isAktif, id]
      );

      const [rows] = await pool.query("SELECT * FROM fine_rules WHERE id = ?", [id]);
      return mapRule(rows[0]);
    },

    // FITUR HAPUS: Agar tombol 'Hapus' di kartu berfungsi
    deleteRule: async (_, { id }) => {
      const pool = getPool();
      // Ambil data sebelum dihapus untuk dikembalikan sebagai respons
      const [rows] = await pool.query("SELECT * FROM fine_rules WHERE id = ?", [id]);
      if (rows.length === 0) return null;
      
      const deletedRule = mapRule(rows[0]);
      await pool.execute("DELETE FROM fine_rules WHERE id = ?", [id]);
      return deletedRule;
    }
  }
};

module.exports = { resolvers };