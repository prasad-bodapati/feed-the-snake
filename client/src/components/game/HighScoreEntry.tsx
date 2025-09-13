import { useState, useCallback } from "react";
import { useSnakeGame } from "@/lib/stores/useSnakeGame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import HighScoreAPI from "@/lib/api/highScores";
import type { InsertHighScore } from "@shared/schema";

const BACKGROUND_COLORS = {
  black: '#000000',
  white: '#ffffff',
  gray: '#6b7280',
  darkBlue: '#1e3a8a',
  darkGreen: '#14532d'
};

interface HighScoreEntryProps {
  onComplete: () => void;
  onCancel: () => void;
}

export default function HighScoreEntry({ onComplete, onCancel }: HighScoreEntryProps) {
  const { backgroundColor, getGameStats } = useSnakeGame();
  const [playerName, setPlayerName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const gameStats = getGameStats();

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!playerName.trim()) {
      setError("Player name is required");
      return;
    }

    if (playerName.trim().length < 2) {
      setError("Player name must be at least 2 characters");
      return;
    }

    if (playerName.trim().length > 20) {
      setError("Player name must be 20 characters or less");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const highScoreData: InsertHighScore = {
        playerName: playerName.trim(),
        score: gameStats.score,
        difficulty: gameStats.difficulty,
        snakeLength: gameStats.snakeLength,
        gameMode: "classic",
        powerUpsUsed: gameStats.powerUpsCollected,
        playTime: gameStats.playTime
      };

      await HighScoreAPI.submitHighScore(highScoreData);
      onComplete();
    } catch (err) {
      console.error("Failed to submit high score:", err);
      setError(err instanceof Error ? err.message : "Failed to submit high score");
    } finally {
      setIsSubmitting(false);
    }
  }, [playerName, gameStats, onComplete]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onCancel();
    }
  }, [onCancel]);

  return (
    <div 
      className="w-full h-full flex items-center justify-center"
      style={{ backgroundColor: BACKGROUND_COLORS[backgroundColor as keyof typeof BACKGROUND_COLORS] }}
      onKeyDown={handleKeyPress}
    >
      <Card className="w-full max-w-md mx-4 bg-black/90 border-yellow-500">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-yellow-400 mb-2">
            🏆 New High Score!
          </CardTitle>
          <div className="text-5xl font-bold text-white mb-2">{gameStats.score}</div>
          <div className="text-sm text-gray-300 space-y-1">
            <p>Difficulty: <span className="text-yellow-300 capitalize">{gameStats.difficulty}</span></p>
            <p>Play Time: <span className="text-yellow-300">{Math.floor(gameStats.playTime / 60)}:{(gameStats.playTime % 60).toString().padStart(2, '0')}</span></p>
            <p>Snake Length: <span className="text-yellow-300">{gameStats.snakeLength}</span></p>
            <p>Power-ups: <span className="text-yellow-300">{gameStats.powerUpsCollected}</span></p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="playerName" className="text-white font-semibold">
                Enter your name:
              </label>
              <Input
                id="playerName"
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Player Name"
                maxLength={20}
                className="bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-yellow-500"
                disabled={isSubmitting}
                autoFocus
              />
              {error && (
                <p className="text-red-400 text-sm">{error}</p>
              )}
            </div>

            <div className="flex space-x-3">
              <Button 
                type="submit"
                disabled={isSubmitting || !playerName.trim()}
                className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-black font-bold py-2 disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Save Score"}
              </Button>
              
              <Button 
                type="button"
                onClick={onCancel}
                variant="outline"
                disabled={isSubmitting}
                className="flex-1 bg-transparent border-gray-600 text-white hover:bg-gray-800"
              >
                Skip
              </Button>
            </div>
          </form>

          <div className="text-center text-xs text-gray-400">
            <p>Your score will be saved to the leaderboard</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}