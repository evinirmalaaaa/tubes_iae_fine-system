const express = require("express");
const { ApolloServer } = require("apollo-server-express");
const cors = require("cors");
require("dotenv").config();

const { typeDefs } = require("./graphql/typeDefs");
const { resolvers } = require("./graphql/resolvers");

async function startServer() {
  const app = express();

  // Membuka akses CORS agar Frontend (5173) dan Sandbox (5003) bisa masuk
  app.use(
    cors({
      origin: true, // Mengizinkan semua origin selama masa development
      credentials: true,
    })
  );

  const server = new ApolloServer({ 
    typeDefs, 
    resolvers,
    // Menambahkan plugin agar landing page Apollo tetap bisa diakses meskipun ada error CORS di browser
    introspection: true, 
  });

  await server.start();
  
  // Mematikan cors bawaan apollo-server karena kita sudah pakai app.use(cors()) di atas
  server.applyMiddleware({ 
    app, 
    path: "/graphql",
    cors: false 
  });

  const PORT = Number(process.env.PORT || 5003);
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Payment Service ready at http://localhost:${PORT}${server.graphqlPath}`);
  });
}

startServer().catch((e) => {
  console.error("Failed to start Payment Service:", e);
  process.exit(1);
});