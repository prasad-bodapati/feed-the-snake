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

export interface GameSettings {
  gridSize: number;
  gameSpeed: number;
  fruitSpawnInterval: number;
  bombSpawnChance: number;
}
