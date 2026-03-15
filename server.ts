import express from "express";
import { createServer } from "http";
import next from "next";
import { Server } from "socket.io";
import { MongoClient } from "mongodb";
import { RoomRepository } from "./src/server/room-repository";
import { SocketHandler } from "./src/server/socket-handler";

const dev = process.env.NODE_ENV !== "production";
const PORT = parseInt(process.env.PORT || "3000", 10);
const MONGO_URI = process.env.MONGODB_URI || "mongodb://localhost:27017";
const DB_NAME = process.env.DB_NAME || "music_machine";

async function main(): Promise<void> {
  // Initialize Next.js
  const app = next({ dev });
  await app.prepare();
  const handle = app.getRequestHandler();

  // Connect to MongoDB with retry
  const mongoClient = new MongoClient(MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
    retryWrites: true,
  });

  console.log("> Connecting to MongoDB...");
  await mongoClient.connect();
  console.log("> MongoDB connected");

  const db = mongoClient.db(DB_NAME);
  const repo = new RoomRepository(mongoClient, db);
  await repo.ensureIndexes();

  // Create HTTP + Socket.IO server
  const server = express();
  const httpServer = createServer(server);
  const io = new Server(httpServer, {
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Health check endpoint
  server.get("/api/health", async (_req, res) => {
    const dbOk = await repo.healthCheck();
    const status = dbOk ? 200 : 503;
    res.status(status).json({
      status: dbOk ? "healthy" : "degraded",
      mongodb: dbOk ? "connected" : "disconnected",
      uptime: process.uptime(),
    });
  });

  // Socket.IO handler
  const socketHandler = new SocketHandler(io, repo);
  socketHandler.listen();

  // Next.js request handler
  server.all("*", (req, res) => handle(req, res));

  // Start server
  httpServer.listen(PORT, () => {
    console.log(`> Music Machine running on http://localhost:${PORT}`);
    console.log(`> Environment: ${dev ? "development" : "production"}`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`\n> ${signal} received, shutting down...`);
    io.close();
    httpServer.close();
    await mongoClient.close();
    console.log("> Shutdown complete");
    process.exit(0);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
