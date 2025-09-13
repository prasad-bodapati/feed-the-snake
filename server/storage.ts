import { drizzle } from "drizzle-orm/neon-http";
import { eq, desc } from "drizzle-orm";
import { users, highScores, type User, type InsertUser, type HighScore, type InsertHighScore } from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const db = drizzle(process.env.DATABASE_URL);

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // High Score methods
  getTopHighScores(limit?: number, difficulty?: string): Promise<HighScore[]>;
  addHighScore(highScore: InsertHighScore): Promise<HighScore>;
  getPlayerHighScores(playerName: string, limit?: number): Promise<HighScore[]>;
  isHighScore(score: number, difficulty?: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // High Score methods
  async getTopHighScores(limit: number = 10, difficulty?: string): Promise<HighScore[]> {
    if (difficulty) {
      const result = await db.select().from(highScores)
        .where(eq(highScores.difficulty, difficulty))
        .orderBy(desc(highScores.score))
        .limit(limit);
      return result;
    } else {
      const result = await db.select().from(highScores)
        .orderBy(desc(highScores.score))
        .limit(limit);
      return result;
    }
  }

  async addHighScore(insertHighScore: InsertHighScore): Promise<HighScore> {
    const result = await db.insert(highScores).values({
      ...insertHighScore,
      gameMode: insertHighScore.gameMode || "classic",
      powerUpsUsed: insertHighScore.powerUpsUsed || 0,
    }).returning();
    return result[0];
  }

  async getPlayerHighScores(playerName: string, limit: number = 5): Promise<HighScore[]> {
    const result = await db.select().from(highScores)
      .where(eq(highScores.playerName, playerName))
      .orderBy(desc(highScores.score))
      .limit(limit);
    
    return result;
  }

  async isHighScore(score: number, difficulty?: string): Promise<boolean> {
    const topScores = await this.getTopHighScores(10, difficulty);
    
    // If we have less than 10 scores, it's a high score
    if (topScores.length < 10) {
      return true;
    }
    
    // Check if score is higher than the lowest top score
    const lowestTopScore = topScores[topScores.length - 1];
    return score > lowestTopScore.score;
  }
}

export const storage = new DatabaseStorage();
