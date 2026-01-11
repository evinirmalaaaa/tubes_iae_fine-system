import React from "react";
import { Download, CheckCircle, RefreshCcw, CreditCard } from "lucide-react";
import { ApolloProvider, gql, useQuery } from "@apollo/client";
// Pastikan ini menggunakan kurung kurawal sesuai dengan export const di apolloPayment.js
import { paymentClient } from "../apolloPayment";

// 1. QUERY: Mengambil riwayat pembayaran dari Port 5003
const GET_ALL_PAYMENTS = gql`
  query GetAllPayments {
    getAllPayments {
      id
      fineId
      mahasiswa
      nim
      jumlah
      metode
      status
      referenceCode
      createdAt
    }
  }
`;

function PaymentsUI() {
  const { data, loading, error, refetch } = useQuery(GET_ALL_PAYMENTS, {
    fetchPolicy: "network-only", // Selalu ambil data terbaru dari server
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <div className="animate-spin text-indigo-600">
        <RefreshCcw size={40} />
      </div>
      <p className="text-slate-500 font-medium tracking-wide">Menghubungkan ke Payment Service...</p>
    </div>
  );

  if (error)
    return (
      <div className="p-10">
        <div className="bg-red-50 border border-red-100 rounded-[24px] p-8 text-center">
          <p className="text-red-600 font-bold text-lg mb-2">Gagal Memuat Riwayat Pembayaran</p>
          <p className="text-red-400 text-sm mb-6">{error.message}</p>
          <button
            className="px-6 py-2 bg-white border border-red-200 text-red-600 rounded-xl font-bold hover:bg-red-100 transition-all shadow-sm"
            onClick={() => refetch()}
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );

  const paymentsData = data?.getAllPayments ?? [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        {/* Header Table */}
        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-white">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
              <CreditCard size={20} />
            </div>
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">
              Riwayat Pembayaran
            </h3>
          </div>

          <button
            className="flex items-center gap-2 text-indigo-600 font-black text-[11px] hover:bg-indigo-50 px-4 py-2 rounded-xl transition-all uppercase tracking-widest border border-transparent hover:border-indigo-100"
            onClick={() => refetch()}
          >
            <RefreshCcw size={14} /> Refresh Data
          </button>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto text-left">
          <table className="w-full border-collapse">
            <thead className="bg-slate-50/50">
              <tr>
                <th className="py-4 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">ID Pembayaran</th>
                <th className="py-4 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Mahasiswa</th>
                <th className="py-4 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Jumlah</th>
                <th className="py-4 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Metode</th>
                <th className="py-4 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="py-4 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {paymentsData.length > 0 ? (
                paymentsData.map((payment) => (
                  <tr key={payment.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="py-5 px-8 text-sm font-bold text-indigo-600 uppercase tracking-tight">
                      #{payment.id.slice(-6)}
                    </td>

                    <td className="py-5 px-8">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-700 uppercase">{payment.mahasiswa || "N/A"}</span>
                        <span className="text-[10px] text-slate-400 font-medium">{payment.nim || "-"}</span>
                      </div>
                    </td>

                    <td className="py-5 px-8 text-sm font-black text-slate-800 uppercase tracking-wide">
                      Rp {Number(payment.jumlah || 0).toLocaleString("id-ID")}
                    </td>

                    <td className="py-5 px-8 text-[10px] text-slate-500 uppercase font-bold tracking-tight">
                      <span className="bg-slate-100 px-2 py-1 rounded-md">{payment.metode}</span>
                    </td>

                    <td className="py-5 px-8">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                        payment.status === 'SUCCESS' || payment.status === 'LUNAS' 
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                        : "bg-amber-50 text-amber-600 border-amber-100"
                      }`}>
                        <CheckCircle size={12} /> {payment.status}
                      </span>
                    </td>

                    <td className="py-5 px-8 text-center">
                      <button className="inline-flex items-center gap-2 text-indigo-600 font-black text-[10px] hover:underline uppercase tracking-widest transition-all opacity-60 group-hover:opacity-100">
                        <Download size={14} /> Bukti
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="py-20 px-8 text-center" colSpan={6}>
                    <div className="flex flex-col items-center justify-center space-y-2 opacity-30">
                      <CreditCard size={48} />
                      <p className="text-sm font-bold uppercase tracking-widest">Belum ada data pembayaran</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// 2. MAIN EXPORT: Membungkus UI dengan Provider yang mengarah ke Port 5003
export default function Payments() {
  return (
    <ApolloProvider client={paymentClient}>
      <PaymentsUI />
    </ApolloProvider>
  );
}