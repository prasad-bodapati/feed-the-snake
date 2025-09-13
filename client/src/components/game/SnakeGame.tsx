import { useEffect, useRef } from "react";
import { useSnakeGame } from "@/lib/stores/useSnakeGame";
import StartMenu from "./StartMenu";
import GameCanvas from "./GameCanvas";
import GameHUD from "./GameHUD";
import GameOverScreen from "./GameOverScreen";

export default function SnakeGame() {
  const { gamePhase, initializeGame } = useSnakeGame();
  const gameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  return (
    <div 
      ref={gameRef}
      className="w-full h-full relative focus:outline-none bg-black"
      tabIndex={0}
    >
      {gamePhase === 'menu' && <StartMenu />}
      
      {gamePhase === 'playing' && (
        <>
          <GameCanvas />
          <GameHUD />
        </>
      )}
      
      {gamePhase === 'gameOver' && <GameOverScreen />}
    </div>
  );
}
