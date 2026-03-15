import { Server, Socket } from "socket.io";
import { RoomRepository } from "./room-repository";
import { validateStateUpdate } from "../lib/validation";
import { ServerToClientEvents, ClientToServerEvents } from "../lib/types";

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

const RATE_LIMIT_MS = 50;
const CLEANUP_DELAY_MS = 10_000; // 10s grace period before deleting empty room

export class SocketHandler {
  private io: TypedServer;
  private repo: RoomRepository;
  private lastUpdate: Map<string, number> = new Map();
  private cleanupTimers: Map<string, NodeJS.Timeout> = new Map();

  constructor(io: TypedServer, repo: RoomRepository) {
    this.io = io;
    this.repo = repo;
  }

  listen(): void {
    this.io.on("connection", (socket: TypedSocket) => {
      let currentRoom: string | null = null;

      socket.on("joinRoom", async (roomId: string) => {
        if (typeof roomId !== "string" || roomId.length < 1 || roomId.length > 50) {
          socket.emit("error", "Invalid room ID");
          return;
        }

        // Leave previous room if any
        if (currentRoom) {
          socket.leave(currentRoom);
          this.onLeaveRoom(currentRoom);
        }

        currentRoom = roomId;
        socket.join(roomId);

        // Cancel pending cleanup — someone rejoined
        this.cancelCleanup(roomId);

        try {
          const state = await this.repo.getOrCreate(roomId);
          socket.emit("state", state);
          this.emitUserCount(roomId);
        } catch (err) {
          console.error(`Failed to load room ${roomId}:`, err);
          socket.emit("error", "Failed to load room");
        }
      });

      socket.on("update", async (fields) => {
        if (!currentRoom) {
          socket.emit("error", "Join a room first");
          return;
        }

        // Rate limit per socket
        const now = Date.now();
        const last = this.lastUpdate.get(socket.id) ?? 0;
        if (now - last < RATE_LIMIT_MS) return;
        this.lastUpdate.set(socket.id, now);

        // Validate payload
        const validated = validateStateUpdate(fields);
        if (!validated) {
          socket.emit("error", "Invalid update payload");
          return;
        }

        try {
          const updated = await this.repo.update(currentRoom, validated);
          if (updated) {
            this.io.to(currentRoom).emit("state", updated);
          }
        } catch (err) {
          console.error(`Failed to update room ${currentRoom}:`, err);
          socket.emit("error", "Failed to update state");
        }
      });

      socket.on("disconnect", () => {
        this.lastUpdate.delete(socket.id);
        if (currentRoom) {
          this.onLeaveRoom(currentRoom);
        }
      });
    });
  }

  private onLeaveRoom(roomId: string): void {
    const count = this.getRoomSize(roomId);
    this.io.to(roomId).emit("roomUsers", count);

    if (count === 0) {
      this.scheduleCleanup(roomId);
    }
  }

  private scheduleCleanup(roomId: string): void {
    // Don't double-schedule
    if (this.cleanupTimers.has(roomId)) return;

    const timer = setTimeout(async () => {
      this.cleanupTimers.delete(roomId);

      // Re-check — someone may have joined during the grace period
      if (this.getRoomSize(roomId) > 0) return;

      try {
        await this.repo.delete(roomId);
      } catch (err) {
        console.error(`Failed to clean up room ${roomId}:`, err);
      }
    }, CLEANUP_DELAY_MS);

    this.cleanupTimers.set(roomId, timer);
  }

  private cancelCleanup(roomId: string): void {
    const timer = this.cleanupTimers.get(roomId);
    if (timer) {
      clearTimeout(timer);
      this.cleanupTimers.delete(roomId);
    }
  }

  private emitUserCount(roomId: string): void {
    this.io.to(roomId).emit("roomUsers", this.getRoomSize(roomId));
  }

  private getRoomSize(roomId: string): number {
    return this.io.sockets.adapter.rooms.get(roomId)?.size ?? 0;
  }
}
