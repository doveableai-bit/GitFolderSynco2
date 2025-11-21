import { db } from "./db";
import { syncHistory, type InsertSyncHistory, type SyncHistory } from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  // Sync history methods
  addSyncHistory(data: InsertSyncHistory): Promise<SyncHistory>;
  getAllSyncHistory(): Promise<SyncHistory[]>;
}

export class DBStorage implements IStorage {
  async addSyncHistory(data: InsertSyncHistory): Promise<SyncHistory> {
    const [result] = await db.insert(syncHistory).values(data).returning();
    return result;
  }

  async getAllSyncHistory(): Promise<SyncHistory[]> {
    return db.select().from(syncHistory).orderBy(desc(syncHistory.createdAt));
  }
}

export const storage = new DBStorage();
