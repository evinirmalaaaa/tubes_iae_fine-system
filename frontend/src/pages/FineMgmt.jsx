import React, { useMemo, useState, useEffect } from "react";
import { Search, CheckCircle, Clock, X } from "lucide-react";

// =========================
// CONFIG
// =========================
const GRAPHQL_URL =
  import.meta?.env?.VITE_FINE_GRAPHQL_URL || "http://localhost:5001/graphql";

const todayISO = () => new Date().toISOString().slice(0, 10);

const formatRupiahText = (num) => {
  const n = Number(num || 0);
  return `Rp ${n.toLocaleString("id-ID")}`;
};

const normalizeBorrowingId = (v) => String(v || "").trim().toUpperCase();

// =========================
// GraphQL Helpers (fetch)
// =========================
async function gqlRequest({ query, variables = {} }) {
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }
  if (json?.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join(" | "));
  }
  return json.data;
}

const Q_GET_ALL = `
  query {
    getAllFines {
      id
      peminjamanId
      memberId
      mahasiswa
      buku
      jumlahDenda
      alasan
      status
      tanggalDibuat
    }
  }
`;

const M_CREATE_FINE = `
  mutation CreateFine($peminjamanId: String!, $hariTerlambat: Int) {
    createFine(peminjamanId: $peminjamanId, hariTerlambat: $hariTerlambat) {
      id
      peminjamanId
      memberId
      mahasiswa
      buku
      jumlahDenda
      alasan
      status
      tanggalDibuat
    }
  }
`;

const M_UPDATE_STATUS = `
  mutation UpdateStatus($id: ID!, $status: String!) {
    updateStatusBayar(id: $id, status: $status) {
      id
      status
    }
  }
`;

// =========================
// Status mapper UI <-> Backend
// =========================
const statusLabel = (st) => {
  const s = String(st || "").toUpperCase();
  if (s === "PAID") return "Lunas";
  if (s === "PENDING") return "Pending";
  return "Belum Bayar"; // UNPAID default
};

const statusBadgeClass = (st) => {
  const s = String(st || "").toUpperCase();
  if (s === "PAID") return "bg-green-100 text-green-700";
  if (s === "PENDING") return "bg-yellow-100 text-yellow-700";
  return "bg-red-100 text-red-700";
};

const statusIcon = (st) => {
  const s = String(st || "").toUpperCase();
  if (s === "PAID") return <CheckCircle className="w-3 h-3" />;
  return <Clock className="w-3 h-3" />;
};

// =========================
// Component
// =========================
const FineMgmt = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errText, setErrText] = useState("");

  // search & filter
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua Status");

  // modal "Generate Denda"
  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState({
    peminjamanId: "",
    hariTerlambat: "",
    tanggal: todayISO(), // cuma untuk UI (backend punya tanggalDibuat)
  });

  // modal "Detail"
  const [openDetail, setOpenDetail] = useState(false);
  const [selectedFine, setSelectedFine] = useState(null);
  const [savingStatus, setSavingStatus] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setErrText("");
    try {
      const d = await gqlRequest({ query: Q_GET_ALL });
      setData(Array.isArray(d?.getAllFines) ? d.getAllFines : []);
    } catch (e) {
      setErrText(e.message || "Gagal fetch data denda");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();

    return (Array.isArray(data) ? data : []).filter((fine) => {
      const matchQ =
        !qq ||
        String(fine.id || "").toLowerCase().includes(qq) ||
        String(fine.peminjamanId || "").toLowerCase().includes(qq) ||
        String(fine.memberId || "").toLowerCase().includes(qq) ||
        String(fine.mahasiswa || "").toLowerCase().includes(qq) ||
        String(fine.buku || "").toLowerCase().includes(qq);

      const st = String(fine.status || "").toUpperCase();
      const matchStatus =
        statusFilter === "Semua Status" ||
        (statusFilter === "Belum Bayar" && st !== "PAID") ||
        (statusFilter === "Lunas" && st === "PAID") ||
        (statusFilter === "Pending" && st === "PENDING");

      return matchQ && matchStatus;
    });
  }, [data, q, statusFilter]);

  const openAddModal = () => {
    setForm({ peminjamanId: "", hariTerlambat: "", tanggal: todayISO() });
    setOpenAdd(true);
  };

  const closeAddModal = () => setOpenAdd(false);

  const submitAdd = async (e) => {
    e.preventDefault();
    setErrText("");

    const peminjamanId = normalizeBorrowingId(form.peminjamanId);
    const hari = form.hariTerlambat === "" ? null : parseInt(form.hariTerlambat, 10);

    if (!peminjamanId) {
      alert("Mohon isi Borrowing ID / Peminjaman ID (contoh: BOR-XXXXX).");
      return;
    }
    if (hari !== null && (!Number.isFinite(hari) || hari < 0)) {
      alert("Hari terlambat harus angka (boleh kosong kalau backend bisa hitung dari dueDate/returnDate).");
      return;
    }

    try {
      const d = await gqlRequest({
        query: M_CREATE_FINE,
        variables: { peminjamanId, hariTerlambat: hari },
      });

      const created = d?.createFine;
      if (created) {
        // prepend biar muncul paling atas
        setData((prev) => [created, ...(Array.isArray(prev) ? prev : [])]);
        setOpenAdd(false);
      }
    } catch (e2) {
      setErrText(e2.message || "Gagal generate denda");
    }
  };

  const openDetailModal = (fine) => {
    setSelectedFine(fine);
    setOpenDetail(true);
  };

  const closeDetailModal = () => {
    setOpenDetail(false);
    setSelectedFine(null);
  };

  const setStatus = async (newStatus) => {
    if (!selectedFine) return;
    setSavingStatus(true);
    setErrText("");
    try {
      const d = await gqlRequest({
        query: M_UPDATE_STATUS,
        variables: { id: selectedFine.id, status: newStatus },
      });

      const updated = d?.updateStatusBayar;
      if (updated?.status) {
        // update local list
        setData((prev) =>
          (Array.isArray(prev) ? prev : []).map((f) =>
            String(f.id) === String(selectedFine.id) ? { ...f, status: updated.status } : f
          )
        );
        // update modal state
        setSelectedFine((p) => ({ ...(p || {}), status: updated.status }));
      }
    } catch (e) {
      setErrText(e.message || "Gagal update status");
    } finally {
      setSavingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Error banner */}
      {errText && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errText}
        </div>
      )}

      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              type="text"
              placeholder="Cari ID denda / BOR / nama / memberId / buku..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 w-96"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option>Semua Status</option>
            <option>Belum Bayar</option>
            <option>Pending</option>
            <option>Lunas</option>
          </select>

          <button
            onClick={loadAll}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        <button
          onClick={openAddModal}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          + Generate Denda dari Borrowing ID
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-4 px-6 text-sm font-semibold text-gray-700">ID Denda</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-700">Mahasiswa</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-700">Buku</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-700">Alasan</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-700">Jumlah Denda</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-700">Status</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-700">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((fine) => (
                <tr key={fine.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-6 text-sm font-medium text-indigo-600">{fine.id}</td>

                  <td className="py-4 px-6 text-sm text-gray-800">
                    <p className="font-medium">{fine.mahasiswa || "-"}</p>
                    <p className="text-xs text-gray-500">{fine.memberId || "-"}</p>

                    <p className="text-[11px] text-gray-400 mt-1">
                      Peminjaman:{" "}
                      <span className="font-semibold">{fine.peminjamanId || "-"}</span>
                    </p>
                  </td>

                  <td className="py-4 px-6 text-sm text-gray-800">{fine.buku || "-"}</td>
                  <td className="py-4 px-6 text-sm text-gray-600">{fine.alasan || "-"}</td>

                  <td className="py-4 px-6 text-sm font-semibold text-gray-800 italic uppercase tracking-tighter">
                    {formatRupiahText(fine.jumlahDenda)}
                  </td>

                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${statusBadgeClass(
                        fine.status
                      )}`}
                    >
                      {statusIcon(fine.status)}
                      {statusLabel(fine.status)}
                    </span>
                  </td>

                  <td className="py-4 px-6">
                    <button
                      onClick={() => openDetailModal(fine)}
                      className="px-3 py-1 text-xs bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 px-6 text-center text-sm text-gray-500">
                    Data tidak ditemukan.
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td colSpan={7} className="py-10 px-6 text-center text-sm text-gray-500">
                    Memuat data...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL GENERATE DENDA */}
      {openAdd && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={closeAddModal} />
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-gray-200 overflow-hidden">
              <div className="flex items-start justify-between px-6 py-4 border-b border-gray-100">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Generate Denda dari Borrowing ID</h2>
                  <p className="text-sm text-gray-500">
                    Masukkan <b>Borrowing ID (BOR-xxxx)</b> dan opsional <b>hari terlambat</b>.
                  </p>
                </div>
                <button
                  onClick={closeAddModal}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={submitAdd} className="px-6 py-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-500">Borrowing ID / Peminjaman ID</label>
                    <input
                      value={form.peminjamanId}
                      onChange={(e) => setForm((p) => ({ ...p, peminjamanId: e.target.value }))}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Contoh: BOR-BE0004A0"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-500">
                      Hari Terlambat <span className="text-gray-400">(boleh kosong)</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.hariTerlambat}
                      onChange={(e) => setForm((p) => ({ ...p, hariTerlambat: e.target.value }))}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Contoh: 2"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs text-gray-500">Tanggal (UI saja)</label>
                    <input
                      type="date"
                      value={form.tanggal}
                      onChange={(e) => setForm((p) => ({ ...p, tanggal: e.target.value }))}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">
                      Backend pakai <b>tanggalDibuat</b> sendiri. Ini cuma tampilan.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeAddModal}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-medium"
                  >
                    Generate
                  </button>
                </div>

                <p className="text-[11px] text-gray-400">
                  Tips: pakai Borrowing ID yang ada di sistem peminjaman temanmu (misal <b>BOR-BE0004A0</b>).
                </p>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETAIL */}
      {openDetail && selectedFine && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={closeDetailModal} />
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-xl rounded-2xl bg-white shadow-xl border border-gray-200 overflow-hidden">
              <div className="flex items-start justify-between px-6 py-4 border-b border-gray-100">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Detail Denda <span className="text-indigo-600">{selectedFine.id}</span>
                  </h2>
                  <p className="text-sm text-gray-500">Informasi lengkap denda.</p>
                </div>
                <button
                  onClick={closeDetailModal}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-6 py-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-xs text-gray-500">Mahasiswa</p>
                    <p className="mt-1 font-semibold text-gray-900">{selectedFine.mahasiswa || "-"}</p>
                    <p className="text-sm text-gray-600">{selectedFine.memberId || "-"}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Peminjaman:{" "}
                      <span className="font-semibold">{selectedFine.peminjamanId || "-"}</span>
                    </p>
                  </div>

                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-xs text-gray-500">Buku</p>
                    <p className="mt-1 font-semibold text-gray-900">{selectedFine.buku || "-"}</p>
                  </div>

                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-xs text-gray-500">Alasan</p>
                    <p className="mt-1 font-semibold text-gray-900">{selectedFine.alasan || "-"}</p>
                  </div>

                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-xs text-gray-500">Jumlah Denda</p>
                    <p className="mt-1 font-semibold text-gray-900 italic uppercase tracking-tighter">
                      {formatRupiahText(selectedFine.jumlahDenda)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-gray-200 p-4 sm:col-span-2">
                    <p className="text-xs text-gray-500">Tanggal Dibuat</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {selectedFine.tanggalDibuat ? new Date(selectedFine.tanggalDibuat).toLocaleString("id-ID") : "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${statusBadgeClass(
                      selectedFine.status
                    )}`}
                  >
                    {statusIcon(selectedFine.status)}
                    {statusLabel(selectedFine.status)}
                  </span>

                  <div className="flex gap-2">
                    <button
                      disabled={savingStatus}
                      onClick={() => setStatus("UNPAID")}
                      className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs"
                    >
                      Set UNPAID
                    </button>
                    <button
                      disabled={savingStatus}
                      onClick={() => setStatus("PENDING")}
                      className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs"
                    >
                      Set PENDING
                    </button>
                    <button
                      disabled={savingStatus}
                      onClick={() => setStatus("PAID")}
                      className="px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 text-xs"
                    >
                      Set PAID
                    </button>

                    <button
                      onClick={closeDetailModal}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      Tutup
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-gray-400">
                  Kalau FE kamu masih belum berubah, cek <b>VITE_FINE_GRAPHQL_URL</b> dan restart dev server.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FineMgmt;
