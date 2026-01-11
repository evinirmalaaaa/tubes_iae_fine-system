// src/App.jsx
import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import FineMgmt from "./pages/FineMgmt";
import Rules from "./pages/Rules";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";

const App = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Data dummy (sementara)
  const [finesData] = useState([
    {
      id: "F001",
      mahasiswa: "Andi Wijaya",
      nim: "102022330001",
      buku: "Introduction to Algorithms",
      denda: 15000,
      alasan: "Terlambat 3 hari",
      status: "BELUM_BAYAR",
      tanggal: "2025-01-01",
      jatuhTempo: "2025-01-05",
    },
    {
      id: "F002",
      mahasiswa: "Siti Nurhaliza",
      nim: "10202233045",
      buku: "Database Systems",
      denda: 25000,
      alasan: "Terlambat 5 hari",
      status: "LUNAS",
      tanggal: "2024-12-28",
      jatuhTempo: "2025-01-02",
    },
  ]);

  const [rulesData] = useState([
    { id: "R001", nama: "Keterlambatan Standar", tarifPerHari: 5000, dendaMaks: 50000, status: "aktif" },
    { id: "R002", nama: "Buku Referensi", tarifPerHari: 7500, dendaMaks: 75000, status: "aktif" },
  ]);

  const [paymentsData] = useState([
    { id: "P001", mahasiswa: "Siti Nurhaliza", jumlah: 25000, metode: "QRIS" },
    { id: "P002", mahasiswa: "Dewi Lestari", jumlah: 30000, metode: "TRANSFER_BANK" },
  ]);

  const chartData = [
    { bulan: "Agu", denda: 12, pembayaran: 10 },
    { bulan: "Sep", denda: 15, pembayaran: 13 },
    { bulan: "Jan", denda: 8, pembayaran: 6 },
  ];

  const statusData = [
    { name: "Lunas", value: 2 },
    { name: "Belum Bayar", value: 2 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans antialiased">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} sidebarOpen={sidebarOpen} />
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-0"}`}>
        <Header activeTab={activeTab} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="p-6 max-w-7xl mx-auto">
          {activeTab === "dashboard" && <Dashboard finesData={finesData} chartData={chartData} statusData={statusData} />}
          {activeTab === "denda" && <FineMgmt finesData={finesData} />}
          {activeTab === "aturan" && <Rules rulesData={rulesData} />}
          {activeTab === "pembayaran" && <Payments paymentsData={paymentsData} />}
          {activeTab === "laporan" && <Reports chartData={chartData} />}
        </main>
      </div>
    </div>
  );
};

export default App;
