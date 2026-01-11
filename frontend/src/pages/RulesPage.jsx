import React, { useMemo, useState } from "react";
import { gql, useMutation, useQuery } from "@apollo/client";

// 1. QUERY: Mengambil semua data dari rule_db
const GET_ALL_RULES = gql`
  query GetAllRules {
    getAllRules {
      id
      namaAturan
      tarifPerHari
      dendaMaksimal
      aktif
    }
  }
`;

// 2. MUTATION: Tambah Aturan
const CREATE_RULE = gql`
  mutation CreateRule($namaAturan: String!, $tarifPerHari: Int!, $dendaMaksimal: Int, $aktif: Boolean) {
    createRule(namaAturan: $namaAturan, tarifPerHari: $tarifPerHari, dendaMaksimal: $dendaMaksimal, aktif: $aktif) {
      id
      namaAturan
    }
  }
`;

// 3. MUTATION: Update (Edit & Jadikan Aktif)
const UPDATE_RULE = gql`
  mutation UpdateRule($id: ID!, $namaAturan: String!, $tarifPerHari: Int!, $dendaMaksimal: Int, $aktif: Boolean) {
    updateRule(id: $id, namaAturan: $namaAturan, tarifPerHari: $tarifPerHari, dendaMaksimal: $dendaMaksimal, aktif: $aktif) {
      id
      namaAturan
      aktif
    }
  }
`;

// 4. MUTATION: Hapus
const DELETE_RULE = gql`
  mutation DeleteRule($id: ID!) {
    deleteRule(id: $id) {
      id
    }
  }
`;

function formatRupiah(n) {
  return `Rp ${Number(n).toLocaleString("id-ID")}`;
}

export default function RulesPage() {
  const { data, loading, error } = useQuery(GET_ALL_RULES, {
    fetchPolicy: "cache-and-network",
  });

  const rules = useMemo(() => data?.getAllRules ?? [], [data]);

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState("create");
  const [form, setForm] = useState({
    id: "",
    namaAturan: "",
    tarifPerHari: 5000,
    dendaMaksimal: "",
    aktif: true,
  });

  // Integrasi Mutation ke Backend Port 5002
  const [createRule, { loading: creating }] = useMutation(CREATE_RULE, {
    refetchQueries: [{ query: GET_ALL_RULES }],
  });

  const [updateRule, { loading: updating }] = useMutation(UPDATE_RULE, {
    refetchQueries: [{ query: GET_ALL_RULES }],
  });

  const [deleteRule, { loading: deleting }] = useMutation(DELETE_RULE, {
    refetchQueries: [{ query: GET_ALL_RULES }],
  });

  function openCreate() {
    setMode("create");
    setForm({ id: "", namaAturan: "", tarifPerHari: 5000, dendaMaksimal: "", aktif: true });
    setIsOpen(true);
  }

  function openEdit(rule) {
    setMode("edit");
    setForm({
      id: rule.id,
      namaAturan: rule.namaAturan,
      tarifPerHari: rule.tarifPerHari,
      dendaMaksimal: rule.dendaMaksimal ?? "",
      aktif: rule.aktif,
    });
    setIsOpen(true);
  }

  async function onSubmit(e) {
    e.preventDefault();
    const variables = {
      namaAturan: form.namaAturan,
      tarifPerHari: parseInt(form.tarifPerHari),
      dendaMaksimal: form.dendaMaksimal ? parseInt(form.dendaMaksimal) : null,
      aktif: form.aktif,
    };

    if (mode === "create") {
      await createRule({ variables });
    } else {
      await updateRule({ variables: { id: form.id, ...variables } });
    }
    setIsOpen(false);
  }

  // FUNGSI JADIKAN AKTIF
  async function onSetActive(rule) {
    await updateRule({
      variables: {
        id: rule.id,
        namaAturan: rule.namaAturan,
        tarifPerHari: rule.tarifPerHari,
        dendaMaksimal: rule.dendaMaksimal,
        aktif: true, // Paksa jadi aktif
      },
    });
  }

  async function onDelete(id) {
    if (confirm("Yakin mau hapus?")) {
      await deleteRule({ variables: { id } });
    }
  }

  if (loading) return <div className="p-6 text-indigo-600">Menghubungkan ke Rule Service...</div>;
  if (error) return <div className="p-6 text-red-600">Error: {error.message}</div>;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-indigo-900">Aturan Denda (CRUD)</h1>
        <button onClick={openCreate} className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">+ Tambah Aturan</button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {rules.map((r) => (
          <div key={r.id} className={`border rounded-xl p-4 space-y-2 ${r.aktif ? 'border-green-500 bg-green-50/30' : ''}`}>
            <div className="flex items-center justify-between">
              <div className="font-bold text-gray-800">{r.namaAturan}</div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${r.aktif ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"}`}>
                {r.aktif ? "AKTIF" : "NONAKTIF"}
              </span>
            </div>
            <div className="text-sm">Tarif/hari: <span className="font-semibold">{formatRupiah(r.tarifPerHari)}</span></div>
            <div className="text-sm text-gray-500">Maksimal: {r.dendaMaksimal ? formatRupiah(r.dendaMaksimal) : "-"}</div>
            
            <div className="flex gap-2 pt-3 border-t">
              <button onClick={() => openEdit(r)} className="px-3 py-1 text-sm rounded-lg border bg-white hover:bg-gray-50">Edit</button>
              <button onClick={() => onDelete(r.id)} className="px-3 py-1 text-sm rounded-lg border text-red-600 bg-white hover:bg-red-50">Hapus</button>
              {!r.aktif && (
                <button onClick={() => onSetActive(r)} className="ml-auto px-3 py-1 text-sm rounded-lg bg-green-600 text-white hover:bg-green-700">Jadikan Aktif</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="font-bold text-xl mb-4">{mode === "create" ? "Tambah Aturan" : "Edit Aturan"}</h2>
            <form onSubmit={onSubmit} className="space-y-4">
              <input className="w-full border rounded-xl p-3" placeholder="Nama Aturan" value={form.namaAturan} onChange={(e) => setForm({ ...form, namaAturan: e.target.value })} required />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" className="w-full border rounded-xl p-3" placeholder="Tarif/Hari" value={form.tarifPerHari} onChange={(e) => setForm({ ...form, tarifPerHari: e.target.value })} required />
                <input type="number" className="w-full border rounded-xl p-3" placeholder="Maksimal" value={form.dendaMaksimal} onChange={(e) => setForm({ ...form, dendaMaksimal: e.target.value })} />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input type="checkbox" checked={form.aktif} onChange={(e) => setForm({ ...form, aktif: e.target.checked })} /> Set as Active Rule
              </label>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsOpen(false)} className="flex-1 px-4 py-2 border rounded-xl">Batal</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}