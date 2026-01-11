const express = require("express");
const cors = require("cors");
const { ApolloServer } = require("apollo-server-express");
require("dotenv").config();

const { typeDefs } = require("./graphql/typeDefs");
const { resolvers } = require("./graphql/resolvers");

function buildAllowedOrigins() {
  const raw = [
    process.env.ALLOWED_ORIGINS || "",
    process.env.CORS_ORIGIN || "",
  ]
    .join(",")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  // default dev origins
  const defaults = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:5001",
    "http://127.0.0.1:5001",
    "https://studio.apollographql.com",
    "https://studio.apollographql.com:443",
  ];

  // gabung + unique
  return Array.from(new Set([...raw, ...defaults]));
}

async function startServer() {
  const app = express();

  const allowedOrigins = buildAllowedOrigins();

  app.use(
    cors({
      origin: (origin, cb) => {
        // tool seperti curl/postman kadang origin undefined -> allow
        if (!origin) return cb(null, true);

        // kalau kamu set ALLOWED_ORIGINS="*" -> allow semua
        if (
          (process.env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).includes("*")
        ) {
          return cb(null, true);
        }

        if (allowedOrigins.includes(origin)) return cb(null, true);

        console.error("[CORS] Blocked origin:", origin);
        console.error("[CORS] Allowed origins:", allowedOrigins);
        return cb(new Error("Not allowed by CORS"));
      },
      credentials: true,
    })
  );

  app.use(express.json());

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => ({ req }),
  });

  await server.start();
  server.applyMiddleware({ app, path: "/graphql" });

  const PORT = Number(process.env.FINE_SERVICE_PORT || process.env.PORT || 5001);

  app.listen(PORT, () => {
    console.log(
      `🚀 Fine Service GraphQL ready at http://localhost:${PORT}${server.graphqlPath}`
    );
    console.log("[CORS] Allowed origins:", allowedOrigins);
  });
}

startServer().catch((err) => {
  console.error("❌ Failed to start server:", err);
  process.exit(1);
});
