const axios = require("axios");

async function checkPeminjamanStatus(peminjamanId) {
  const gatewayUrl = (process.env.BORROWING_SERVICE_URL || "").trim();
  
  try {
    // LANGKAH 1: Ambil data peminjaman
    const response = await axios.post(gatewayUrl, {
      query: `
        query {
          borrowing(borrowing_id: "${peminjamanId}") {
            memberId
            bookId
          }
        }
      `
    }, { timeout: 8000 });

    const borrow = response.data?.data?.borrowing;

    // JIKA DATA DITEMUKAN, LANGSUNG RETURN ID-NYA DULU (Biar gak Fallback)
    if (borrow && borrow.memberId) {
      console.log("[SUKSES] Data ditemukan:", borrow.memberId);
      
      // Ambil detail nama & buku secara terpisah (pake try-catch biar gak ngerusak hasil borrow)
      let nama = `Member: ${borrow.memberId}`;
      let judul = `Buku: ${borrow.bookId}`;

      try {
        const info = await axios.post(gatewayUrl, {
          query: `
            query {
              member(member_id: "${borrow.memberId}") { name }
              book(id: ${borrow.bookId}) { title }
            }
          `
        });
        if (info.data?.data?.member?.name) nama = info.data.data.member.name;
        if (info.data?.data?.book?.title) judul = info.data.data.book.title;
      } catch (e) { console.log("[INFO] Detail nama/buku gagal, pake ID saja."); }

      return {
        peminjamanId,
        memberId: borrow.memberId,
        mahasiswa: nama,
        buku: judul,
        hariTerlambat: 1
      };
    }
  } catch (error) {
    // INI YANG BIKIN MUNCUL "TERIDENTIFIKASI"
    console.error("[ERROR] Gagal konek ke partner:", error.message);
  }
  return null; 
}

module.exports = { checkPeminjamanStatus };