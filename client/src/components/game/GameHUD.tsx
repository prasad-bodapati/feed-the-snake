import { useSnakeGame } from "@/lib/stores/useSnakeGame";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Shield, Star, Clock } from "lucide-react";
import type { ActivePowerUp } from "@/lib/game/types";

export default function GameHUD() {
  const { score, fruitTimer, activePowerUps } = useSnakeGame();
  const { isMuted, toggleMute } = useAudio();
  
  const getPowerUpIcon = (type: string) => {
    switch (type) {
      case 'invincibility': return <Shield size={16} className="text-yellow-400" />;
      case 'scoreMultiplier': return <Star size={16} className="text-green-400" />;
      case 'slowTime': return <Clock size={16} className="text-blue-400" />;
      default: return null;
    }
  };
  
  const getPowerUpName = (type: string) => {
    switch (type) {
      case 'invincibility': return 'Shield';
      case 'scoreMultiplier': return '2x Score';
      case 'slowTime': return 'Slow Time';
      default: return type;
    }
  };

  return (
    <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10">
      {/* Score and Timer */}
      <div className="bg-black/80 text-white px-4 py-2 rounded-lg border border-gray-600">
        <div className="text-2xl font-bold">Score: {score}</div>
        <div className="text-sm text-gray-300">
          Next fruits in: {Math.ceil(fruitTimer / 1000)}s
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        <Button
          onClick={toggleMute}
          variant="outline"
          size="sm"
          className="bg-black/80 border-gray-600 text-white hover:bg-gray-800"
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </Button>
      </div>

      {/* Active Power-ups */}
      <div className="flex flex-col gap-2">
        {activePowerUps && activePowerUps.length > 0 && (
          <div className="bg-black/80 text-white px-4 py-2 rounded-lg border border-gray-600">
            <div className="text-sm font-semibold mb-2">Active Power-ups:</div>
            <div className="flex flex-col gap-1">
              {activePowerUps.map((powerUp, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  {getPowerUpIcon(powerUp.type)}
                  <span>{getPowerUpName(powerUp.type)}</span>
                  <span className="text-gray-300">({Math.ceil(powerUp.remaining / 1000)}s)</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Instructions */}
        <div className="bg-black/80 text-white px-4 py-2 rounded-lg border border-gray-600 text-sm">
          <div>Use ↑↓←→ or WASD to move</div>
          <div className="text-gray-300">🍎 +10pts • 💣 Game Over • ⚡ Power-ups</div>
        </div>
      </div>
    </div>
  );
}
