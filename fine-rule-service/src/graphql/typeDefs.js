// fine-rule-service/src/graphql/typeDefs.js
const { gql } = require("apollo-server-express");

const typeDefs = gql`
  type Rule {
    id: ID!
    namaAturan: String!
    tarifPerHari: Int!
    dendaMaksimal: Int
    aktif: Boolean!
    createdAt: String
    updatedAt: String
  }

  type Query {
    # Mengambil semua daftar aturan untuk ditampilkan di dashboard
    getAllRules: [Rule!]!
    getRuleById(id: ID!): Rule
    # Mengambil aturan yang sedang aktif (Label AKTiF hijau)
    getActiveRule: Rule
  }

  type Mutation {
    # Membuat aturan denda baru
    createRule(
      namaAturan: String!
      tarifPerHari: Int!
      dendaMaksimal: Int
      aktif: Boolean
    ): Rule!

    # Mengupdate aturan (Triggered oleh tombol Simpan di modal Edit)
    updateRule(
      id: ID!
      namaAturan: String!
      tarifPerHari: Int!
      dendaMaksimal: Int
      aktif: Boolean
    ): Rule!

    # Menghapus aturan (Triggered oleh tombol Hapus merah)
    # Diubah menjadi mengembalikan objek Rule agar sesuai dengan resolver deleteRule kita
    deleteRule(id: ID!): Rule
  }
`;

module.exports = { typeDefs };