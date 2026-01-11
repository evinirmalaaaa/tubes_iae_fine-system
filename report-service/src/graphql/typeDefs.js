const { gql } = require('apollo-server-express');

const typeDefs = gql`
  # Data untuk grafik batang (Bar Chart) di halaman Laporan
  type MonthlyReport {
    bulan: String!
    totalDenda: Int!    # Gabungan semua denda yang muncul
    totalLunas: Int!    # Denda yang sudah dibayar lewat port 5003
  }

  # Data untuk 4 kartu statistik di bagian atas dashboard
  type DashboardStats {
    totalActiveFines: Int! # Jumlah denda yang belum dibayar
    unpaidAmount: Int!     # Total nilai uang denda yang belum masuk
    paidToday: Int!        # Total uang yang masuk hari ini
    averageFine: Int!      # Rata-rata besar denda per mahasiswa
  }

  # Data untuk tabel laporan detail (opsional jika ingin ditambah)
  type SummaryReport {
    totalTransactions: Int!
    growthRate: Float      # Persentase kenaikan denda dibanding bulan lalu
  }

  type Query {
    # Dipanggil oleh grafik batang di Frontend
    getMonthlyStats: [MonthlyReport!]!
    
    # Dipanggil untuk mengisi angka-angka di kartu Dashboard
    getDashboardSummary: DashboardStats!
    
    # Query tambahan untuk laporan performa sistem
    getSystemHealth: String
  }
`;

module.exports = { typeDefs };