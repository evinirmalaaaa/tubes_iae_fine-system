const { gql } = require("apollo-server-express");

const typeDefs = gql`
  type Payment {
    id: ID!
    fineId: String!
    mahasiswa: String
    nim: String
    jumlah: Int!
    metode: String!
    status: String!
    referenceCode: String
    receiptCode: String
    receiptText: String
    tanggalBayar: String
    createdAt: String
    updatedAt: String
  }

  type Query {
    getAllPayments: [Payment!]!
    getPaymentById(id: ID!): Payment
    getPaymentsByFineId(fineId: String!): [Payment!]!
    getPaymentsByNim(nim: String!): [Payment!]!
  }

  type Mutation {
    createPayment(
      fineId: String!
      mahasiswa: String
      nim: String
      jumlah: Int!
      metode: String!
    ): Payment!

    updatePaymentStatus(id: ID!, status: String!): Payment!

    generateReceipt(id: ID!): Payment!

    deletePayment(id: ID!): Boolean!
  }
`;

module.exports = { typeDefs };
