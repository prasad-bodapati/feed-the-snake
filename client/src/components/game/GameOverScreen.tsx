import { useState, useEffect, useCallback } from "react";
import { useSnakeGame } from "@/lib/stores/useSnakeGame";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import HighScoreEntry from "./HighScoreEntry";
import HighScoreAPI from "@/lib/api/highScores";

const BACKGROUND_COLORS = {
  black: '#000000',
  white: '#ffffff',
  gray: '#6b7280',
  darkBlue: '#1e3a8a',
  darkGreen: '#14532d'
};

export default function GameOverScreen() {
  const { score, backgroundColor, difficulty, restartGame, returnToMenu, getGameStats } = useSnakeGame();
  const [showHighScoreEntry, setShowHighScoreEntry] = useState(false);
  const [isCheckingHighScore, setIsCheckingHighScore] = useState(true);
  const [isHighScore, setIsHighScore] = useState(false);
  
  const checkForHighScore = useCallback(async () => {
    try {
      const result = await HighScoreAPI.isHighScore(score, difficulty);
      setIsHighScore(result);
      setShowHighScoreEntry(result);
    } catch (error) {
      console.error("Failed to check high score:", error);
      setIsHighScore(false);
    } finally {
      setIsCheckingHighScore(false);
    }
  }, [score, difficulty]);
  
  useEffect(() => {
    if (score > 0) {
      checkForHighScore();
    } else {
      setIsCheckingHighScore(false);
    }
  }, [score, checkForHighScore]);
  
  const handleHighScoreComplete = useCallback(() => {
    setShowHighScoreEntry(false);
  }, []);
  
  const handleSkipHighScore = useCallback(() => {
    setShowHighScoreEntry(false);
  }, []);
  
  // Show high score entry form if score qualifies
  if (showHighScoreEntry) {
    return (
      <HighScoreEntry 
        onComplete={handleHighScoreComplete}
        onCancel={handleSkipHighScore}
      />
    );
  }
  
  // Show loading state while checking for high score
  if (isCheckingHighScore) {
    return (
      <div 
        className="w-full h-full flex items-center justify-center"
        style={{ backgroundColor: BACKGROUND_COLORS[backgroundColor as keyof typeof BACKGROUND_COLORS] }}
      >
        <Card className="w-full max-w-md mx-4 bg-black/90 border-gray-500">
          <CardContent className="text-center py-8">
            <div className="text-white text-lg">Checking score...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div 
      className="w-full h-full flex items-center justify-center"
      style={{ backgroundColor: BACKGROUND_COLORS[backgroundColor as keyof typeof BACKGROUND_COLORS] }}
    >
      <Card className="w-full max-w-md mx-4 bg-black/90 border-red-500">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold text-red-500 mb-2">
            {isHighScore ? "🏆 New High Score!" : "Game Over!"}
          </CardTitle>
          <div className="text-6xl font-bold text-white">{score}</div>
          <p className="text-gray-300">Final Score</p>
          {isHighScore && (
            <div className="text-yellow-400 font-semibold mt-2">
              Congratulations! 🎉
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Button 
              onClick={restartGame}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 text-lg"
            >
              Play Again
            </Button>
            
            <Button 
              onClick={returnToMenu}
              variant="outline"
              className="w-full bg-transparent border-gray-600 text-white hover:bg-gray-800 font-bold py-3 text-lg"
            >
              Main Menu
            </Button>
          </div>

          <div className="text-center text-sm text-gray-400 pt-2">
            <div className="mb-3">
              <div className="text-gray-300 space-y-1">
                <p>Difficulty: <span className="text-blue-300 capitalize">{difficulty}</span></p>
                <p>Play Time: <span className="text-blue-300">{Math.floor(getGameStats().playTime / 60)}:{(getGameStats().playTime % 60).toString().padStart(2, '0')}</span></p>
                <p>Snake Length: <span className="text-blue-300">{getGameStats().snakeLength}</span></p>
                <p>Power-ups: <span className="text-blue-300">{getGameStats().powerUpsCollected}</span></p>
              </div>
            </div>
            {isHighScore && <p className="text-yellow-400">🏆 This score made it to the leaderboard!</p>}
            {!isHighScore && score >= 100 && <p className="text-blue-400">🎉 Great job!</p>}
            {!isHighScore && score >= 50 && score < 100 && <p className="text-green-400">Good effort! 👍</p>}
            {!isHighScore && score < 50 && <p>Keep trying! 🐍</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}