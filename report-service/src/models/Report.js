const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  bulan: { 
    type: String, 
    required: true 
  }, // Contoh: "Januari 2024"
  tahun: { 
    type: Number, 
    required: true 
  },
  statistik: {
    totalDendaMasuk: { type: Number, default: 0 },
    totalDendaLunas: { type: Number, default: 0 },
    jumlahMahasiswaMelanggar: { type: Number, default: 0 }
  },
  tanggalGenerate: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Report', ReportSchema);