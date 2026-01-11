import React from 'react';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Book, AlertCircle, CheckCircle, TrendingUp, Clock } from 'lucide-react';

const Dashboard = ({ chartData = [], statusData = [], finesData = [] }) => {
  // Mapping Warna Statis agar dideteksi oleh Tailwind JIT Engine
  const colorMap = {
    blue: { 
      bg: 'bg-blue-50', 
      icon: 'text-blue-600',
      border: 'border-blue-100'
    },
    red: { 
      bg: 'bg-red-50', 
      icon: 'text-red-600',
      border: 'border-red-100'
    },
    green: { 
      bg: 'bg-green-50', 
      icon: 'text-green-600',
      border: 'border-green-100'
    },
    purple: { 
      bg: 'bg-purple-50', 
      icon: 'text-purple-600',
      border: 'border-purple-100'
    },
  };

  // kompatibilitas: backend = jumlahDenda, FE lama = denda
  const getAmount = (fine) => fine?.jumlahDenda ?? fine?.denda ?? 0;

  // status backend: UNPAID, PENDING, PAID
  const normalizeStatus = (s) => String(s || '').toUpperCase();

  const isPaid = (fine) => normalizeStatus(fine?.status) === 'PAID';
  const isPending = (fine) => normalizeStatus(fine?.status) === 'PENDING';
  const isUnpaid = (fine) => normalizeStatus(fine?.status) === 'UNPAID';

  const statusBadge = (fine) => {
    const st = normalizeStatus(fine?.status);

    if (st === 'PAID') {
      return {
        cls: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        icon: <CheckCircle size={10} />,
        text: 'Settled',
      };
    }
    if (st === 'PENDING') {
      return {
        cls: 'bg-amber-50 text-amber-700 border-amber-100',
        icon: <Clock size={10} />,
        text: 'Verifying',
      };
    }
    // UNPAID default
    return {
      cls: 'bg-rose-50 text-rose-600 border-rose-100',
      icon: <Clock size={10} />,
      text: 'Pending',
    };
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* STAT CARDS SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Denda Bulan Ini', value: '4', subtext: 'Rp 80.000', icon: Book, color: 'blue', trend: '+12%' },
          { label: 'Denda Belum Lunas', value: '2', subtext: 'Rp 25.000', icon: AlertCircle, color: 'red', trend: '-5%' },
          { label: 'Pembayaran Hari Ini', value: '2', subtext: 'Rp 55.000', icon: CheckCircle, color: 'green', trend: '+8%' },
          { label: 'Rata-rata Denda', value: 'Rp 20K', subtext: 'Per transaksi', icon: TrendingUp, color: 'purple', trend: '+3%' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white rounded-[24px] shadow-sm border border-slate-100 p-6 hover:shadow-md transition-all hover:-translate-y-1">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-2xl ${colorMap[stat.color].bg}`}>
                <stat.icon className={`w-6 h-6 ${colorMap[stat.color].icon}`} />
              </div>
              <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider ${
                stat.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
              }`}>
                {stat.trend}
              </span>
            </div>
            <h3 className="text-3xl font-black text-slate-800 mb-1 tracking-tighter uppercase">{stat.value}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
            <p className="text-[10px] font-medium text-slate-400 mt-1">{stat.subtext}</p>
          </div>
        ))}
      </div>

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] shadow-sm border border-slate-100 p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Tren Denda & Pembayaran</h3>
            <div className="flex gap-4">
              <span className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase">
                <div className="w-2.5 h-2.5 rounded-full bg-[#f43f5e]"></div> Denda
              </span>
              <span className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase">
                <div className="w-2.5 h-2.5 rounded-full bg-[#10b981]"></div> Lunas
              </span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="bulan" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="denda" stroke="#f43f5e" strokeWidth={4} dot={{r: 4, fill: '#f43f5e', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 8}} name="Denda Baru" />
                <Line type="monotone" dataKey="pembayaran" stroke="#10b981" strokeWidth={4} dot={{r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff'}} name="Pembayaran" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 p-8">
          <h3 className="text-lg font-black text-slate-800 mb-6 uppercase tracking-tight text-center">Status Pembayaran</h3>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value">
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 space-y-3">
            {statusData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{item.name}</span>
                </div>
                <span className="text-sm font-black text-slate-800">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-white">
          <h3 className="text-lg font-black text-slate-800 uppercase">Denda Terbaru</h3>
          <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline bg-indigo-50 px-4 py-2 rounded-full transition-colors">
            Lihat Semua
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">ID Denda</th>
                <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mahasiswa</th>
                <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Buku</th>
                <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Denda</th>
                <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(finesData || []).slice(0, 3).map((fine) => {
                const badge = statusBadge(fine);
                return (
                  <tr key={fine.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-5 px-8 text-xs font-bold text-indigo-600 uppercase">{fine.id}</td>
                    <td className="py-5 px-8">
                      <p className="text-xs font-black text-slate-700 uppercase">{fine.mahasiswa || "-"}</p>
                      <p className="text-[10px] font-medium text-slate-400 tracking-tighter">{fine.nim || "-"}</p>
                    </td>
                    <td className="py-5 px-8 text-xs font-bold text-slate-500 uppercase">{fine.buku || "-"}</td>
                    <td className="py-5 px-8 text-sm font-black text-slate-800 uppercase">
                      Rp {Number(getAmount(fine)).toLocaleString('id-ID')}
                    </td>
                    <td className="py-5 px-8">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${badge.cls}`}>
                        {badge.icon}
                        {badge.text}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {(finesData || []).length === 0 && (
            <div className="py-10 text-center text-sm text-slate-400">Belum ada data denda.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
