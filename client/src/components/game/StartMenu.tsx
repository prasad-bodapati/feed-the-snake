import { useState } from "react";
import { useSnakeGame } from "@/lib/stores/useSnakeGame";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DifficultyLevel } from "@/lib/game/types";
import Leaderboard from "./Leaderboard";

const SNAKE_COLORS = {
  green: '#22c55e',
  blue: '#3b82f6', 
  red: '#ef4444',
  yellow: '#eab308',
  purple: '#8b5cf6'
};

const BACKGROUND_COLORS = {
  black: '#000000',
  white: '#ffffff',
  gray: '#6b7280',
  darkBlue: '#1e3a8a',
  darkGreen: '#14532d'
};

const DIFFICULTY_LEVELS: Record<DifficultyLevel, { label: string; description: string; color: string }> = {
  easy: { label: 'Easy', description: 'Slower snake, fewer bombs', color: '#22c55e' },
  medium: { label: 'Medium', description: 'Normal speed, moderate bombs', color: '#eab308' },
  hard: { label: 'Hard', description: 'Fast snake, more bombs', color: '#ef4444' }
};

export default function StartMenu() {
  const { startGame, snakeColor, backgroundColor, difficulty, setSnakeColor, setBackgroundColor, setDifficulty } = useSnakeGame();
  const [selectedSnakeColor, setSelectedSnakeColor] = useState(snakeColor);
  const [selectedBgColor, setSelectedBgColor] = useState(backgroundColor);
  const [selectedDifficulty, setSelectedDifficulty] = useState(difficulty);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const handleStartGame = () => {
    setSnakeColor(selectedSnakeColor);
    setBackgroundColor(selectedBgColor);
    setDifficulty(selectedDifficulty);
    startGame();
  };

  const handleCloseLeaderboard = () => {
    setShowLeaderboard(false);
  };

  // Show leaderboard if requested
  if (showLeaderboard) {
    return <Leaderboard onClose={handleCloseLeaderboard} />;
  }

  return (
    <div 
      className="w-full h-full flex items-center justify-center"
      style={{ backgroundColor: BACKGROUND_COLORS[selectedBgColor as keyof typeof BACKGROUND_COLORS] }}
    >
      <Card className="w-full max-w-md mx-4 bg-black/80 border-gray-600">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold text-white mb-2">🐍 Snake Game</CardTitle>
          <p className="text-gray-300">Use arrow keys or WASD to move</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <label className="text-white font-semibold">Snake Color</label>
            <Select value={selectedSnakeColor} onValueChange={setSelectedSnakeColor}>
              <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-600">
                {Object.entries(SNAKE_COLORS).map(([key, color]) => (
                  <SelectItem key={key} value={key} className="text-white hover:bg-gray-700">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: color }}
                      />
                      <span className="capitalize">{key}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <label className="text-white font-semibold">Background Color</label>
            <Select value={selectedBgColor} onValueChange={setSelectedBgColor}>
              <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-600">
                {Object.entries(BACKGROUND_COLORS).map(([key, color]) => (
                  <SelectItem key={key} value={key} className="text-white hover:bg-gray-700">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded border border-gray-500"
                        style={{ backgroundColor: color }}
                      />
                      <span className="capitalize">{key.replace('dark', 'Dark ')}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <label className="text-white font-semibold">Difficulty Level</label>
            <Select value={selectedDifficulty} onValueChange={(value: DifficultyLevel) => setSelectedDifficulty(value)}>
              <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-600">
                {Object.entries(DIFFICULTY_LEVELS).map(([key, config]) => (
                  <SelectItem key={key} value={key} className="text-white hover:bg-gray-700">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: config.color }}
                      />
                      <div className="flex flex-col">
                        <span className="font-medium">{config.label}</span>
                        <span className="text-xs text-gray-400">{config.description}</span>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="pt-4 space-y-3">
            <Button 
              onClick={handleStartGame}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 text-lg"
            >
              Start Game
            </Button>
            
            <Button 
              onClick={() => setShowLeaderboard(true)}
              variant="outline"
              className="w-full bg-transparent border-blue-600 text-blue-400 hover:bg-blue-600 hover:text-white font-bold py-3 text-lg"
            >
              🏆 Leaderboard
            </Button>
          </div>

          <div className="text-center text-sm text-gray-400 space-y-1">
            <p>🍎 Eat fruits to grow and score points</p>
            <p>💣 Avoid bombs and boundaries</p>
            <p>⏱️ New fruits spawn every 5 seconds</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
