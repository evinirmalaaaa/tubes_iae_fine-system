import React from 'react';
import { Book, TrendingUp, FileText, CreditCard, User } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, sidebarOpen }) => (
  <div className={`fixed left-0 top-0 h-full bg-gradient-to-b from-indigo-900 to-indigo-950 text-white transition-all duration-300 z-20 ${sidebarOpen ? 'w-64' : 'w-0'} overflow-hidden`}>
    <div className="p-6 border-b border-indigo-800">
      <div className="flex items-center gap-3">
        <Book className="w-8 h-8 text-indigo-300" />
        <div>
          <h1 className="text-xl font-bold">Fine System</h1>
          <p className="text-xs text-indigo-300">Sistem Denda Perpustakaan</p>
        </div>
      </div>
    </div>
    
    <nav className="p-4 space-y-2">
      {[
        { id: 'dashboard', icon: TrendingUp, label: 'Dashboard' },
        { id: 'denda', icon: Book, label: 'Kelola Denda' },
        { id: 'aturan', icon: FileText, label: 'Aturan Denda' },
        { id: 'pembayaran', icon: CreditCard, label: 'Pembayaran' },
        { id: 'laporan', icon: FileText, label: 'Laporan & Analitik' },
      ].map(item => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            activeTab === item.id 
              ? 'bg-white text-indigo-900 shadow-lg' 
              : 'hover:bg-indigo-800 text-indigo-200'
          }`}
        >
          <item.icon className="w-5 h-5" />
          <span className="font-medium">{item.label}</span>
        </button>
      ))}
    </nav>

    <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-indigo-800">
      <div className="flex items-center gap-3 px-4 py-3 bg-indigo-800 rounded-lg">
        <User className="w-8 h-8 text-indigo-300" />
        <div>
          <p className="text-sm font-medium">Admin</p>
          <p className="text-xs text-indigo-300">Pustakawan</p>
        </div>
      </div>
    </div>
  </div>
);

export default Sidebar;