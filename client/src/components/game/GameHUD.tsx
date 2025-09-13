import { useSnakeGame } from "@/lib/stores/useSnakeGame";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX } from "lucide-react";

export default function GameHUD() {
  const { score, fruitTimer } = useSnakeGame();
  const { isMuted, toggleMute } = useAudio();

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

      {/* Instructions */}
      <div className="bg-black/80 text-white px-4 py-2 rounded-lg border border-gray-600 text-sm">
        <div>Use ↑↓←→ or WASD to move</div>
        <div className="text-gray-300">🍎 +10pts • 💣 Game Over</div>
      </div>
    </div>
  );
}
