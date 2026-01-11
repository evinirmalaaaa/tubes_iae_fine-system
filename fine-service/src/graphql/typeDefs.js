const { gql } = require("apollo-server-express");

const typeDefs = gql`
  type Fine {
    id: ID!
    peminjamanId: String!
    memberId: String
    mahasiswa: String!
    nim: String
    buku: String
    jumlahDenda: Int!
    alasan: String
    status: String!
    tanggalDibuat: String
  }

  type Query {
    getAllFines: [Fine!]!
    checkPartnerConnection(memberId: String): String
  }

  type Mutation {
    createFine(peminjamanId: String!, memberId: String, hariTerlambat: Int): Fine!
    deleteFine(id: ID!): Boolean
  }
`;

module.exports = { typeDefs };