import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertHighScoreSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // High Score API routes
  
  // Get leaderboard - top high scores
  app.get("/api/highscores", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const difficulty = req.query.difficulty as string;
      
      const highScores = await storage.getTopHighScores(limit, difficulty);
      res.json(highScores);
    } catch (error) {
      console.error("Error fetching high scores:", error);
      res.status(500).json({ error: "Failed to fetch high scores" });
    }
  });
  
  // Submit a new high score
  app.post("/api/highscores", async (req, res) => {
    try {
      const validatedData = insertHighScoreSchema.parse(req.body);
      const highScore = await storage.addHighScore(validatedData);
      res.status(201).json(highScore);
    } catch (error) {
      console.error("Error adding high score:", error);
      res.status(400).json({ error: "Invalid high score data" });
    }
  });
  
  // Get player's personal high scores
  app.get("/api/highscores/player/:playerName", async (req, res) => {
    try {
      const { playerName } = req.params;
      const limit = parseInt(req.query.limit as string) || 5;
      
      const playerHighScores = await storage.getPlayerHighScores(playerName, limit);
      res.json(playerHighScores);
    } catch (error) {
      console.error("Error fetching player high scores:", error);
      res.status(500).json({ error: "Failed to fetch player high scores" });
    }
  });
  
  // Check if a score qualifies as a high score
  app.get("/api/highscores/check/:score", async (req, res) => {
    try {
      const score = parseInt(req.params.score);
      const difficulty = req.query.difficulty as string;
      
      if (isNaN(score)) {
        return res.status(400).json({ error: "Invalid score" });
      }
      
      const isHigh = await storage.isHighScore(score, difficulty);
      res.json({ isHighScore: isHigh });
    } catch (error) {
      console.error("Error checking high score:", error);
      res.status(500).json({ error: "Failed to check high score" });
    }
  });

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  const httpServer = createServer(app);

  return httpServer;
}
