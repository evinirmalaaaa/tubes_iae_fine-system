const mongoose = require('mongoose');

const fineSchema = new mongoose.Schema({
  peminjamanId: { type: String, required: true },
  mahasiswa: { type: String, required: true },
  nim: { type: String, required: true },
  buku: { type: String, required: true },
  jumlahDenda: { type: Number, required: true },
  alasan: { type: String, required: true },
  status: { type: String, enum: ['BELUM_BAYAR', 'LUNAS'], default: 'BELUM_BAYAR' },
  tanggalDibuat: { type: String, default: () => new Date().toISOString() }
});

module.exports = mongoose.model('Fine', fineSchema);