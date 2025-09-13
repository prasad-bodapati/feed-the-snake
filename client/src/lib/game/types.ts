export type GamePhase = 'menu' | 'playing' | 'gameOver';

export interface Position {
  x: number;
  y: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface GameCallbacks {
  onGameOver: () => void;
  onScoreUpdate: (points: number) => void;
  onFruitEaten: () => void;
  onBombHit: () => void;
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface GameSettings {
  gridSize: number;
  gameSpeed: number;
  fruitSpawnInterval: number;
  bombSpawnChance: number;
  difficulty: DifficultyLevel;
}

export interface DifficultyConfig {
  gameSpeed: number;
  bombSpawnChance: number;
  bombSpawnInterval: number;
}

export type PowerUpType = 'invincibility' | 'scoreMultiplier' | 'slowTime';

export interface PowerUp {
  id: string;
  type: PowerUpType;
  position: Position;
  duration: number; // in milliseconds
  value: number; // multiplier value or other numeric effect
}

export interface ActivePowerUp {
  type: PowerUpType;
  remaining: number; // time remaining in milliseconds
  value: number;
}
