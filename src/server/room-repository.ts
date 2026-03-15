import { Collection, Db, MongoClient } from "mongodb";
import { RoomState, DEFAULT_STATE, StateUpdate } from "../lib/types";

export class RoomRepository {
  private collection: Collection<RoomState>;
  private client: MongoClient;

  constructor(client: MongoClient, db: Db) {
    this.client = client;
    this.collection = db.collection<RoomState>("rooms");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ roomId: 1 }, { unique: true });
    await this.collection.createIndex({ createdAt: 1 }, { expireAfterSeconds: 86400 }); // TTL: 24h
  }

  async getOrCreate(roomId: string): Promise<RoomState> {
    const existing = await this.collection.findOne({ roomId });
    if (existing) return existing;

    const doc: Omit<RoomState, "_id"> = {
      ...DEFAULT_STATE,
      roomId,
      createdAt: new Date(),
    };

    await this.collection.insertOne(doc as RoomState);
    return this.collection.findOne({ roomId }) as Promise<RoomState>;
  }

  async update(roomId: string, fields: StateUpdate): Promise<RoomState | null> {
    const result = await this.collection.findOneAndUpdate(
      { roomId },
      { $set: fields },
      { returnDocument: "after" }
    );
    return result;
  }

  async delete(roomId: string): Promise<void> {
    await this.collection.deleteOne({ roomId });
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.client.db("admin").command({ ping: 1 });
      return true;
    } catch {
      return false;
    }
  }
}
