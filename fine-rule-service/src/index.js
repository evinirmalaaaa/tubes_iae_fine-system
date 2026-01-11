// fine-rule-service/src/index.js
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { ApolloServer } = require("apollo-server-express");

const { typeDefs } = require("./graphql/typeDefs");
const { resolvers } = require("./graphql/resolvers");
const { getPool } = require("./db");

async function startServer() {
  const app = express();

  // --- REVISI CORS: Menambahkan port dashboard 5173 & Apollo Sandbox
  const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "https://studio.apollographql.com", // Penting untuk Sandbox
    ...(process.env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean)
  ];

  app.use(
    cors({
      origin: (origin, cb) => {
        // Jika ALLOWED_ORIGINS di .env berisi '*', izinkan semua
        if (process.env.ALLOWED_ORIGINS === "*") return cb(null, true);
        if (!origin) return cb(null, true); // Postman/cURL
        if (allowedOrigins.includes(origin)) return cb(null, true);
        
        console.warn(`[CORS Warning] Origin ${origin} blocked`);
        return cb(null, false); // Ganti ke false agar tidak crash tapi tetap memblokir
      },
      credentials: true,
    })
  );

  app.use(express.json());

  // --- Guard: pastikan import kebaca
  if (!typeDefs) {
    console.error("❌ typeDefs undefined. Pastikan ./graphql/typeDefs.js export { typeDefs }");
    process.exit(1);
  }
  if (!resolvers) {
    console.error("❌ resolvers undefined. Pastikan ./graphql/resolvers.js export { resolvers }");
    process.exit(1);
  }

  // --- Test koneksi MySQL (biar ketauan DB nya bener)
  try {
    const pool = getPool();
    // Memastikan database yang digunakan benar sebelum server start
    const [r] = await pool.query("SELECT DATABASE() AS db, NOW() AS now");
    console.log("✅ Rule Service MySQL connected to:", r[0].db);
  } catch (e) {
    console.error("❌ Gagal konek MySQL di Rule Service:", e.message);
    // Jangan exit jika hanya gagal konek awal, agar container tidak restart terus-menerus
  }

  const server = new ApolloServer({ 
    typeDefs, 
    resolvers,
    // Context bisa ditambahkan jika nanti perlu JWT Auth
    context: ({ req }) => ({ req }) 
  });

  await server.start();
  server.applyMiddleware({ app, path: "/graphql" });

  // Sesuai port di spesifikasi: 5002
  const PORT = Number(process.env.FINE_RULE_PORT || process.env.PORT || 5002);
  app.listen(PORT, () => {
    console.log(`🚀 Fine Rule Service ready at http://localhost:${PORT}${server.graphqlPath}`);
    console.log(`📡 CORS allowed for: ${allowedOrigins.join(", ")}`);
  });
}

startServer().catch((err) => {
  console.error("❌ Failed to start Rule Service:", err);
  process.exit(1);
});