import { useSnakeGame } from "@/lib/stores/useSnakeGame";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const BACKGROUND_COLORS = {
  black: '#000000',
  white: '#ffffff',
  gray: '#6b7280',
  darkBlue: '#1e3a8a',
  darkGreen: '#14532d'
};

export default function GameOverScreen() {
  const { score, backgroundColor, restartGame, returnToMenu } = useSnakeGame();

  return (
    <div 
      className="w-full h-full flex items-center justify-center"
      style={{ backgroundColor: BACKGROUND_COLORS[backgroundColor as keyof typeof BACKGROUND_COLORS] }}
    >
      <Card className="w-full max-w-md mx-4 bg-black/90 border-red-500">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold text-red-500 mb-2">Game Over!</CardTitle>
          <div className="text-6xl font-bold text-white">{score}</div>
          <p className="text-gray-300">Final Score</p>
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
            {score >= 100 && <p className="text-yellow-400">🏆 High Score!</p>}
            {score >= 50 && score < 100 && <p className="text-blue-400">🎉 Great job!</p>}
            {score < 50 && <p>Keep trying! 🐍</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
