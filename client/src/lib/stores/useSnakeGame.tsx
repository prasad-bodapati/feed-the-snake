import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { GamePhase, Position, DifficultyLevel, ActivePowerUp } from "../game/types";

interface SnakeGameState {
  // Game state
  gamePhase: GamePhase;
  score: number;
  snake: Position[];
  fruits: Position[];
  bombs: Position[];
  fruitTimer: number;
  activePowerUps: ActivePowerUp[];
  
  // Settings
  snakeColor: string;
  backgroundColor: string;
  difficulty: DifficultyLevel;
  
  // Actions
  initializeGame: () => void;
  startGame: () => void;
  restartGame: () => void;
  returnToMenu: () => void;
  endGame: () => void;
  updateScore: (points: number) => void;
  resetFruitTimer: () => void;
  setSnakeColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  setDifficulty: (difficulty: DifficultyLevel) => void;
  updateFruitTimer: (delta: number) => void;
  updateActivePowerUps: (powerUps: ActivePowerUp[]) => void;
}

export const useSnakeGame = create<SnakeGameState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    gamePhase: 'menu',
    score: 0,
    snake: [{ x: 10, y: 10 }],
    fruits: [],
    bombs: [],
    fruitTimer: 5000, // 5 seconds in milliseconds
    activePowerUps: [],
    
    // Default settings
    snakeColor: 'green',
    backgroundColor: 'black',
    difficulty: 'medium',
    
    // Actions
    initializeGame: () => {
      set({
        gamePhase: 'menu',
        score: 0,
        snake: [{ x: 10, y: 10 }],
        fruits: [],
        bombs: [],
        fruitTimer: 5000,
        activePowerUps: []
      });
    },
    
    startGame: () => {
      set({
        gamePhase: 'playing',
        score: 0,
        snake: [{ x: 10, y: 10 }],
        fruits: [],
        bombs: [],
        fruitTimer: 5000,
        activePowerUps: []
      });
    },
    
    restartGame: () => {
      set({
        gamePhase: 'playing',
        score: 0,
        snake: [{ x: 10, y: 10 }],
        fruits: [],
        bombs: [],
        fruitTimer: 5000,
        activePowerUps: []
      });
    },
    
    returnToMenu: () => {
      set({
        gamePhase: 'menu',
        score: 0,
        snake: [{ x: 10, y: 10 }],
        fruits: [],
        bombs: [],
        fruitTimer: 5000,
        activePowerUps: []
      });
    },
    
    endGame: () => {
      set({ gamePhase: 'gameOver' });
    },
    
    updateScore: (points: number) => {
      set(state => ({ score: state.score + points }));
    },
    
    resetFruitTimer: () => {
      set({ fruitTimer: 5000 });
    },
    
    updateFruitTimer: (delta: number) => {
      set(state => ({ 
        fruitTimer: Math.max(0, state.fruitTimer - delta) 
      }));
    },
    
    setSnakeColor: (color: string) => {
      set({ snakeColor: color });
    },
    
    setBackgroundColor: (color: string) => {
      set({ backgroundColor: color });
    },
    
    setDifficulty: (difficulty: DifficultyLevel) => {
      set({ difficulty });
    },
    
    updateActivePowerUps: (powerUps: ActivePowerUp[]) => {
      set({ activePowerUps: powerUps });
    }
  }))
);
