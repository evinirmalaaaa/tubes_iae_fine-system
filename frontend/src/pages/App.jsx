import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import FineManagement from './pages/FineMgmt';
import RuleManagement from './pages/Rules';
import PaymentManagement from './pages/Payments';
import ReportAnalytics from './pages/Reports';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // DATA DUMMY (Tetap di sini sebagai 'Source of Truth' sebelum dipindah ke Backend)
  const [finesData] = useState([
    { id: 'F001', mahasiswa: 'Andi Wijaya', nim: '102022330001', buku: 'Introduction to Algorithms', denda: 15000, alasan: 'Terlambat 3 hari', status: 'BELUM_BAYAR', tanggal: '2025-01-01', jatuhTempo: '2025-01-05' },
    { id: 'F002', mahasiswa: 'Siti Nurhaliza', nim: '102022330045', buku: 'Database Systems', denda: 25000, alasan: 'Terlambat 5 hari', status: 'LUNAS', tanggal: '2024-12-28', jatuhTempo: '2025-01-02' },
  ]);

  const chartData = [
    { bulan: 'Agu', denda: 12, pembayaran: 10 },
    { bulan: 'Sep', denda: 15, pembayaran: 13 },
    { bulan: 'Okt', denda: 18, pembayaran: 16 },
    { bulan: 'Nov', denda: 14, pembayaran: 12 },
    { bulan: 'Des', denda: 20, pembayaran: 18 },
    { bulan: 'Jan', denda: 8, pembayaran: 6 },
  ];

  const statusData = [
    { name: 'Lunas', value: 2, color: '#10b981' },
    { name: 'Belum Bayar', value: 2, color: '#ef4444' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        sidebarOpen={sidebarOpen} 
      />
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        <Header 
          activeTab={activeTab} 
          sidebarOpen={sidebarOpen} 
          setSidebarOpen={setSidebarOpen} 
        />
        <main className="p-6">
          {activeTab === 'dashboard' && <Dashboard finesData={finesData} chartData={chartData} statusData={statusData} />}
          {activeTab === 'denda' && <FineManagement finesData={finesData} />}
          {activeTab === 'aturan' && <RuleManagement />}
          {activeTab === 'pembayaran' && <PaymentManagement />}
          {activeTab === 'laporan' && <ReportAnalytics chartData={chartData} />}
        </main>
      </div>
    </div>
  );
};

export default App;