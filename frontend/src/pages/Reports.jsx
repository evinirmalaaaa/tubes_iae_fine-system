import React from 'react';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download } from 'lucide-react';

const Reports = ({ chartData }) => (
  <div className="space-y-6">
    <div className="flex justify-end"><button className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 tracking-widest uppercase italic"><Download size={18}/> Ekspor PDF</button></div>
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4 uppercase italic">Analisis Pertumbuhan</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="bulan" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="pembayaran" fill="#10b981" radius={[4, 4, 0, 0]} name="Paid Items" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
);

export default Reports;