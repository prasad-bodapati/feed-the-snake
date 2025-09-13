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
  onPowerUpCollected?: () => void;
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

// Particle system types
export type ParticleType = 'fruit' | 'bomb' | 'powerup' | 'sparkle';

export interface Particle {
  id: string;
  type: ParticleType;
  x: number;
  y: number;
  vx: number; // velocity x
  vy: number; // velocity y
  size: number;
  color: string;
  life: number; // lifetime in milliseconds
  maxLife: number;
  alpha: number;
}

// Visual effects types
export interface ScreenShake {
  intensity: number;
  duration: number;
  remaining: number;
}

export interface ScorePopup {
  id: string;
  x: number;
  y: number;
  points: number;
  life: number;
  maxLife: number;
  color: string;
}
