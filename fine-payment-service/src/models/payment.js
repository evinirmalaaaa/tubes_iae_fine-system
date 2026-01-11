const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  fineId: { type: String, required: true }, // ID Denda yang dibayar
  mahasiswa: { type: String, required: true },
  jumlah: { type: Number, required: true },
  metode: { type: String, enum: ['QRIS', 'TRANSFER BANK', 'TUNAI'], required: true },
  tanggalBayar: { type: String, default: () => new Date().toISOString() }
});

module.exports = mongoose.model('Payment', PaymentSchema);