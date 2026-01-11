// services/paymentService.js
const axios = require("axios");

const PAYMENT_SERVICE_URL =
  process.env.FINE_PAYMENT_SERVICE_URL || "http://fine-payment-service:5003/graphql";

async function createPaymentFromFine(fine) {
  const mutation = `
    mutation {
      createPayment(
        fineId: "${fine.id}"
        mahasiswa: "${fine.mahasiswa}"
        nim: "${fine.nim || "-"}"
        jumlah: ${fine.jumlahDenda}
        metode: "QRIS"
      ) {
        id
      }
    }
  `;

  await axios.post(
    PAYMENT_SERVICE_URL,
    { query: mutation },
    { headers: { "Content-Type": "application/json" } }
  );
}

module.exports = { createPaymentFromFine };
