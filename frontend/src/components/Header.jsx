import React, { useEffect, useState } from 'react';
import { Menu, X, Bell, Calendar } from 'lucide-react';

// helper format tanggal → 01 JANUARI 2026
const formatTanggalID = (date) => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = date
    .toLocaleDateString('id-ID', { month: 'long' })
    .toUpperCase();
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

const Header = ({ activeTab, sidebarOpen, setSidebarOpen }) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    // update tiap 1 menit (cukup untuk tanggal)
    const interval = setInterval(() => {
      setNow(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 uppercase tracking-tight">
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'denda' && 'Kelola Denda'}
              {activeTab === 'aturan' && 'Aturan Denda'}
              {activeTab === 'pembayaran' && 'Pembayaran'}
              {activeTab === 'laporan' && 'Laporan & Analitik'}
            </h2>
            <p className="text-sm text-gray-500 font-medium">
              Selamat datang di Sistem Denda Perpustakaan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-100 rounded-lg relative">
            <Bell className="w-6 h-6 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* ✅ TANGGAL REAL-TIME */}
          <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
            <Calendar className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-semibold text-gray-700 italic tracking-tighter uppercase">
              {formatTanggalID(now)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;