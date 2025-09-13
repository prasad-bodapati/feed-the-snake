import type { InsertHighScore, HighScore } from '@shared/schema';

const API_BASE = '/api';

export class HighScoreAPI {
  /**
   * Fetch top high scores with optional filtering
   */
  static async getTopHighScores(limit: number = 10, difficulty?: string): Promise<HighScore[]> {
    const params = new URLSearchParams();
    params.append('limit', limit.toString());
    if (difficulty) {
      params.append('difficulty', difficulty);
    }

    const response = await fetch(`${API_BASE}/highscores?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch high scores: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Submit a new high score
   */
  static async submitHighScore(highScore: InsertHighScore): Promise<HighScore> {
    const response = await fetch(`${API_BASE}/highscores`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(highScore),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Failed to submit high score: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get a player's personal high scores
   */
  static async getPlayerHighScores(playerName: string, limit: number = 5): Promise<HighScore[]> {
    const response = await fetch(`${API_BASE}/highscores/player/${encodeURIComponent(playerName)}?limit=${limit}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch player high scores: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Check if a score qualifies as a high score
   */
  static async isHighScore(score: number, difficulty?: string): Promise<boolean> {
    const params = new URLSearchParams();
    if (difficulty) {
      params.append('difficulty', difficulty);
    }

    const response = await fetch(`${API_BASE}/highscores/check/${score}?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`Failed to check high score: ${response.statusText}`);
    }

    const result = await response.json();
    return result.isHighScore;
  }
}

export default HighScoreAPI;