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
  
  // Game statistics tracking
  gameStartTime: number | null;
  playTime: number; // in seconds
  powerUpsCollected: number;
  maxSnakeLength: number;
  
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
  incrementPowerUpsCollected: () => void;
  updateMaxSnakeLength: (length: number) => void;
  updatePlayTime: () => void;
  getGameStats: () => {
    playTime: number;
    powerUpsCollected: number;
    snakeLength: number;
    score: number;
    difficulty: DifficultyLevel;
  };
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
    
    // Game statistics
    gameStartTime: null,
    playTime: 0,
    powerUpsCollected: 0,
    maxSnakeLength: 1,
    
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
        activePowerUps: [],
        gameStartTime: null,
        playTime: 0,
        powerUpsCollected: 0,
        maxSnakeLength: 1
      });
    },
    
    startGame: () => {
      const now = Date.now();
      set({
        gamePhase: 'playing',
        score: 0,
        snake: [{ x: 10, y: 10 }],
        fruits: [],
        bombs: [],
        fruitTimer: 5000,
        activePowerUps: [],
        gameStartTime: now,
        playTime: 0,
        powerUpsCollected: 0,
        maxSnakeLength: 1
      });
    },
    
    restartGame: () => {
      const now = Date.now();
      set({
        gamePhase: 'playing',
        score: 0,
        snake: [{ x: 10, y: 10 }],
        fruits: [],
        bombs: [],
        fruitTimer: 5000,
        activePowerUps: [],
        gameStartTime: now,
        playTime: 0,
        powerUpsCollected: 0,
        maxSnakeLength: 1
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
        activePowerUps: [],
        gameStartTime: null,
        playTime: 0,
        powerUpsCollected: 0,
        maxSnakeLength: 1
      });
    },
    
    endGame: () => {
      const state = get();
      // Calculate final play time if game was started
      if (state.gameStartTime) {
        const finalPlayTime = Math.floor((Date.now() - state.gameStartTime) / 1000);
        set({ 
          gamePhase: 'gameOver',
          playTime: finalPlayTime
        });
      } else {
        set({ gamePhase: 'gameOver' });
      }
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
    },
    
    incrementPowerUpsCollected: () => {
      set(state => ({ 
        powerUpsCollected: state.powerUpsCollected + 1 
      }));
    },
    
    updateMaxSnakeLength: (length: number) => {
      set(state => ({ 
        maxSnakeLength: Math.max(state.maxSnakeLength, length) 
      }));
    },
    
    updatePlayTime: () => {
      const state = get();
      if (state.gameStartTime && state.gamePhase === 'playing') {
        const currentPlayTime = Math.floor((Date.now() - state.gameStartTime) / 1000);
        set({ playTime: currentPlayTime });
      }
    },
    
    getGameStats: () => {
      const state = get();
      return {
        playTime: state.playTime,
        powerUpsCollected: state.powerUpsCollected,
        snakeLength: state.maxSnakeLength,
        score: state.score,
        difficulty: state.difficulty
      };
    }
  }))
);
