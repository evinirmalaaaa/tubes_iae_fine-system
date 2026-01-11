import { ApolloClient, InMemoryCache, HttpLink, gql } from "@apollo/client";

// 1. Konfigurasi Koneksi ke Backend Port 5002
export const ruleClient = new ApolloClient({
  link: new HttpLink({
    uri: import.meta.env.VITE_RULE_API_URL || "http://localhost:5002/graphql",
  }),
  cache: new InMemoryCache(),
});

// 2. Daftar Perintah (Mutations & Queries)

// Mengambil semua data denda untuk ditampilkan di kartu
export const GET_ALL_RULES = gql`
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

// Menambah aturan denda baru
export const CREATE_RULE = gql`
  mutation CreateRule($namaAturan: String!, $tarifPerHari: Int!, $dendaMaksimal: Int, $aktif: Boolean) {
    createRule(namaAturan: $namaAturan, tarifPerHari: $tarifPerHari, dendaMaksimal: $dendaMaksimal, aktif: $aktif) {
      id
      namaAturan
    }
  }
`;

// Update data (Tombol Simpan & Jadikan Aktif)
export const UPDATE_RULE = gql`
  mutation UpdateRule($id: ID!, $namaAturan: String!, $tarifPerHari: Int!, $dendaMaksimal: Int!, $aktif: Boolean) {
    updateRule(id: $id, namaAturan: $namaAturan, tarifPerHari: $tarifPerHari, dendaMaksimal: $dendaMaksimal, aktif: $aktif) {
      id
      namaAturan
      aktif
    }
  }
`;

// Menghapus kartu denda
export const DELETE_RULE = gql`
  mutation DeleteRule($id: ID!) {
    deleteRule(id: $id) {
      id
    }
  }
`;