const { getPool } = require("../db");

const ALLOWED_STATUS = ["PENDING", "SETTLED", "FAILED"];
const ALLOWED_METODE = ["QRIS", "TRANSFER_BANK", "TUNAI"];

/** Map MySQL row -> Payment GraphQL */
function mapPayment(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    fineId: String(row.fineId),
    mahasiswa: row.mahasiswa ?? null,
    nim: row.nim ?? null,
    jumlah: Number(row.jumlah ?? 0),
    metode: row.metode,
    status: row.status,
    referenceCode: row.referenceCode ?? null,
    receiptCode: row.receiptCode ?? null,
    receiptText: row.receiptText ?? null,
    tanggalBayar: row.tanggalBayar ? new Date(row.tanggalBayar).toISOString() : null,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
  };
}

function genCode(prefix = "PAY") {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
}

function normStr(v) {
  return String(v ?? "").trim();
}

const resolvers = {
  Query: {
    getAllPayments: async () => {
      const pool = getPool();
      const [rows] = await pool.query("SELECT * FROM payments ORDER BY createdAt DESC");
      return rows.map(mapPayment);
    },

    getPaymentById: async (_, { id }) => {
      const pool = getPool();
      const [rows] = await pool.query("SELECT * FROM payments WHERE id = ? LIMIT 1", [id]);
      return mapPayment(rows[0]);
    },

    getPaymentsByFineId: async (_, { fineId }) => {
      const fid = normStr(fineId);
      if (!fid) return [];
      const pool = getPool();
      const [rows] = await pool.query(
        "SELECT * FROM payments WHERE fineId = ? ORDER BY createdAt DESC",
        [fid]
      );
      return rows.map(mapPayment);
    },

    getPaymentsByNim: async (_, { nim }) => {
      const n = normStr(nim);
      if (!n) return [];
      const pool = getPool();
      const [rows] = await pool.query(
        "SELECT * FROM payments WHERE nim = ? ORDER BY createdAt DESC",
        [n]
      );
      return rows.map(mapPayment);
    },
  },

  Mutation: {
    createPayment: async (_, { fineId, mahasiswa, nim, jumlah, metode }) => {
      const fid = normStr(fineId);
      if (!fid) throw new Error("fineId wajib diisi");

      const amt = Number(jumlah);
      if (!Number.isFinite(amt) || amt <= 0) throw new Error("jumlah harus > 0");

      const m = normStr(metode).toUpperCase();
      if (!ALLOWED_METODE.includes(m)) {
        throw new Error(`metode tidak valid. Pakai: ${ALLOWED_METODE.join(", ")}`);
      }

      const pool = getPool();
      const referenceCode = genCode("REF");

      const mhs = normStr(mahasiswa) || "-";
      const n = normStr(nim) || "-";

      const [result] = await pool.execute(
        `INSERT INTO payments (fineId, mahasiswa, nim, jumlah, metode, status, referenceCode)
         VALUES (?, ?, ?, ?, ?, 'PENDING', ?)`,
        [fid, mhs, n, amt, m, referenceCode]
      );

      const [rows] = await pool.query("SELECT * FROM payments WHERE id = ?", [result.insertId]);
      return mapPayment(rows[0]);
    },

    updatePaymentStatus: async (_, { id, status }) => {
      const paymentId = Number(id);
      if (!Number.isFinite(paymentId)) throw new Error("id tidak valid");

      const st = normStr(status).toUpperCase();
      if (!ALLOWED_STATUS.includes(st)) {
        throw new Error(`status tidak valid. Pakai: ${ALLOWED_STATUS.join(", ")}`);
      }

      const pool = getPool();

      // kalau SETTLED -> set tanggalBayar = NOW()
      let res;
      if (st === "SETTLED") {
        [res] = await pool.execute(
          `UPDATE payments
           SET status = ?, tanggalBayar = NOW()
           WHERE id = ?`,
          [st, paymentId]
        );
      } else {
        [res] = await pool.execute(
          `UPDATE payments
           SET status = ?
           WHERE id = ?`,
          [st, paymentId]
        );
      }

      if (!res.affectedRows) throw new Error("Payment tidak ditemukan");

      const [rows] = await pool.query("SELECT * FROM payments WHERE id = ?", [paymentId]);
      return mapPayment(rows[0]);
    },

    generateReceipt: async (_, { id }) => {
      const paymentId = Number(id);
      if (!Number.isFinite(paymentId)) throw new Error("id tidak valid");

      const pool = getPool();

      const [rows] = await pool.query("SELECT * FROM payments WHERE id = ? LIMIT 1", [paymentId]);
      const pay = rows[0];
      if (!pay) throw new Error("Payment tidak ditemukan");

      const receiptCode = pay.receiptCode || genCode("RCT");

      const tanggalBayarText = pay.tanggalBayar
        ? new Date(pay.tanggalBayar).toISOString()
        : "-";

      const text = [
        "=== BUKTI PEMBAYARAN DENDA ===",
        `Receipt: ${receiptCode}`,
        `Reference: ${pay.referenceCode || "-"}`,
        `Fine ID: ${pay.fineId}`,
        `Mahasiswa: ${pay.mahasiswa || "-"}`,
        `NIM: ${pay.nim || "-"}`,
        `Jumlah: Rp ${Number(pay.jumlah).toLocaleString("id-ID")}`,
        `Metode: ${pay.metode}`,
        `Status: ${pay.status}`,
        `Tanggal Bayar: ${tanggalBayarText}`,
        "===============================",
      ].join("\n");

      await pool.execute(
        `UPDATE payments SET receiptCode = ?, receiptText = ? WHERE id = ?`,
        [receiptCode, text, paymentId]
      );

      const [newRows] = await pool.query("SELECT * FROM payments WHERE id = ?", [paymentId]);
      return mapPayment(newRows[0]);
    },

    deletePayment: async (_, { id }) => {
      const paymentId = Number(id);
      if (!Number.isFinite(paymentId)) throw new Error("id tidak valid");

      const pool = getPool();
      const [res] = await pool.execute("DELETE FROM payments WHERE id = ?", [paymentId]);
      return res.affectedRows > 0;
    },
  },
};

module.exports = { resolvers };
