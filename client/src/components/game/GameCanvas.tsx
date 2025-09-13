import { useEffect, useRef } from "react";
import { useSnakeGame } from "@/lib/stores/useSnakeGame";
import { useAudio } from "@/lib/stores/useAudio";
import { GameLoop } from "../../lib/game/gameLogic";

const BACKGROUND_COLORS = {
  black: '#000000',
  white: '#ffffff',
  gray: '#6b7280',
  darkBlue: '#1e3a8a',
  darkGreen: '#14532d'
};

const SNAKE_COLORS = {
  green: '#22c55e',
  blue: '#3b82f6', 
  red: '#ef4444',
  yellow: '#eab308',
  purple: '#8b5cf6'
};

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<GameLoop | null>(null);
  const { 
    snake, 
    fruits, 
    bombs, 
    backgroundColor, 
    snakeColor, 
    difficulty,
    gamePhase,
    endGame,
    updateScore,
    resetFruitTimer,
    updateActivePowerUps
  } = useSnakeGame();
  const { playHit, playSuccess, playFruitEat, playBombExplosion, playPowerUpCollect, playGameOver } = useAudio();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || gamePhase !== 'playing') return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize game loop with enhanced audio callbacks
    gameLoopRef.current = new GameLoop(
      canvas, 
      ctx, 
      {
        onGameOver: () => {
          playGameOver();
          endGame();
        },
        onScoreUpdate: updateScore,
        onFruitEaten: () => {
          // Dynamic pitch based on snake length for variety
          const snakeLength = gameLoopRef.current?.getSnakeLength() || 1;
          const pitch = 1.0 + (snakeLength - 1) * 0.05; // Slightly higher pitch as snake grows
          playFruitEat(Math.min(pitch, 1.5)); // Cap pitch to prevent it from getting too high
          resetFruitTimer();
        },
        onBombHit: () => {
          playBombExplosion();
        },
        onPowerUpCollected: () => {
          playPowerUpCollect();
        }
      },
      snakeColor,
      difficulty
    );
    
    // Set up power-up update interval to sync with store
    const powerUpUpdateInterval = setInterval(() => {
      if (gameLoopRef.current) {
        const activePowerUps = gameLoopRef.current.getActivePowerUps();
        updateActivePowerUps(activePowerUps);
      }
    }, 100); // Update every 100ms for smooth countdown

    gameLoopRef.current.start();

    return () => {
      if (gameLoopRef.current) {
        gameLoopRef.current.stop();
      }
      if (powerUpUpdateInterval) {
        clearInterval(powerUpUpdateInterval);
      }
    };
  }, [gamePhase, endGame, updateScore, resetFruitTimer, playSuccess, playHit]);

  // Handle canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      
      if (gameLoopRef.current) {
        gameLoopRef.current.handleResize();
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      style={{ 
        backgroundColor: BACKGROUND_COLORS[backgroundColor as keyof typeof BACKGROUND_COLORS],
        cursor: 'none'
      }}
      tabIndex={0}
    />
  );
}
