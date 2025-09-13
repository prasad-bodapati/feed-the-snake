import { Position, Direction, GameCallbacks, DifficultyLevel, DifficultyConfig } from './types';

const GRID_SIZE = 20;
const FRUIT_SPAWN_INTERVAL = 5000; // 5 seconds

// Difficulty configurations
const DIFFICULTY_CONFIGS: Record<DifficultyLevel, DifficultyConfig> = {
  easy: {
    gameSpeed: 200, // slower
    bombSpawnChance: 0.1, // 10% chance
    bombSpawnInterval: 8000 // bombs spawn every 8 seconds
  },
  medium: {
    gameSpeed: 150, // normal
    bombSpawnChance: 0.3, // 30% chance
    bombSpawnInterval: 6000 // bombs spawn every 6 seconds
  },
  hard: {
    gameSpeed: 100, // faster
    bombSpawnChance: 0.5, // 50% chance
    bombSpawnInterval: 4000 // bombs spawn every 4 seconds
  }
};

const SNAKE_COLORS = {
  green: '#22c55e',
  blue: '#3b82f6', 
  red: '#ef4444',
  yellow: '#eab308',
  purple: '#8b5cf6'
};

// Updated GameLoop with fixed error handling
export class GameLoop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: GameCallbacks;
  private snakeColor: string;
  private difficulty: DifficultyLevel;
  private difficultyConfig: DifficultyConfig;
  
  // Game state
  private snake: Position[] = [{ x: 10, y: 10 }];
  private direction: Direction = 'right';
  private nextDirection: Direction = 'right';
  private fruits: Position[] = [];
  private bombs: Position[] = [];
  private score = 0;
  
  // Timers
  private gameLoopId: number | null = null;
  private lastMoveTime = 0;
  private lastFrameTime = 0;
  private fruitSpawnTimer = 0;
  private bombSpawnTimer = 0;
  
  // Performance monitoring
  private frameCount = 0;
  private lastFpsUpdate = 0;
  private fps = 0;
  private frameTime = 0;
  
  // Game dimensions
  private gridWidth = 0;
  private gridHeight = 0;

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, callbacks: GameCallbacks, snakeColor: string = 'green', difficulty: DifficultyLevel = 'medium') {
    this.canvas = canvas;
    this.ctx = ctx;
    this.callbacks = callbacks;
    this.snakeColor = snakeColor;
    this.difficulty = difficulty;
    this.difficultyConfig = DIFFICULTY_CONFIGS[difficulty];
    
    this.calculateGridDimensions();
    this.setupEventListeners();
    this.spawnInitialFruits();
    this.bombSpawnTimer = this.difficultyConfig.bombSpawnInterval;
  }

  private darkenColor(color: string, factor: number): string {
    // Convert hex to RGB, darken, and convert back
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    const newR = Math.floor(r * factor);
    const newG = Math.floor(g * factor);
    const newB = Math.floor(b * factor);
    
    return `rgb(${newR}, ${newG}, ${newB})`;
  }

  private calculateGridDimensions() {
    this.gridWidth = Math.floor(this.canvas.width / GRID_SIZE);
    this.gridHeight = Math.floor(this.canvas.height / GRID_SIZE);
  }

  private setupEventListeners() {
    const handleKeyPress = (e: KeyboardEvent) => {
      e.preventDefault();
      console.log('Key pressed:', e.key); // Debug logging
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (this.direction !== 'down') this.nextDirection = 'up';
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (this.direction !== 'up') this.nextDirection = 'down';
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (this.direction !== 'right') this.nextDirection = 'left';
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (this.direction !== 'left') this.nextDirection = 'right';
          break;
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    this.canvas.addEventListener('keydown', handleKeyPress);
    
    // Store reference for cleanup
    this.handleKeyPress = handleKeyPress;
  }

  private handleKeyPress: (e: KeyboardEvent) => void = () => {};

  public handleResize() {
    this.calculateGridDimensions();
  }

  private spawnInitialFruits() {
    this.spawnFruits();
    this.fruitSpawnTimer = FRUIT_SPAWN_INTERVAL;
  }

  private spawnFruits() {
    this.fruits = [];
    
    // Spawn exactly 5 fruits
    for (let i = 0; i < 5; i++) {
      const fruit = this.getRandomPosition();
      if (fruit && !this.isPositionOccupied(fruit)) {
        this.fruits.push(fruit);
      }
    }
  }
  
  private spawnBombs() {
    // Prevent unbounded bomb growth - cap at 10 bombs
    if (this.bombs.length >= 10) {
      return;
    }
    
    // Spawn bombs based on difficulty configuration
    const shouldSpawnBomb = Math.random() < this.difficultyConfig.bombSpawnChance;
    
    if (shouldSpawnBomb) {
      const bomb = this.getRandomPosition();
      if (bomb && !this.isPositionOccupied(bomb)) {
        this.bombs.push(bomb);
      }
    }
  }

  private getRandomPosition(): Position | null {
    if (this.gridWidth <= 0 || this.gridHeight <= 0) return null;
    
    const maxAttempts = 100;
    for (let i = 0; i < maxAttempts; i++) {
      const pos = {
        x: Math.floor(Math.random() * this.gridWidth),
        y: Math.floor(Math.random() * this.gridHeight)
      };
      
      if (!this.isPositionOccupied(pos)) {
        return pos;
      }
    }
    return null;
  }

  private isPositionOccupied(pos: Position): boolean {
    // Check snake
    if (this.snake.some(segment => segment.x === pos.x && segment.y === pos.y)) {
      return true;
    }
    
    // Check fruits
    if (this.fruits.some(fruit => fruit.x === pos.x && fruit.y === pos.y)) {
      return true;
    }
    
    // Check bombs
    if (this.bombs.some(bomb => bomb.x === pos.x && bomb.y === pos.y)) {
      return true;
    }
    
    return false;
  }

  private moveSnake() {
    this.direction = this.nextDirection;
    const head = { ...this.snake[0] };
    
    switch (this.direction) {
      case 'up':
        head.y--;
        break;
      case 'down':
        head.y++;
        break;
      case 'left':
        head.x--;
        break;
      case 'right':
        head.x++;
        break;
    }
    
    // Check boundary collision
    if (head.x < 0 || head.x >= this.gridWidth || head.y < 0 || head.y >= this.gridHeight) {
      this.callbacks.onGameOver();
      return;
    }
    
    // Check self collision
    if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      this.callbacks.onGameOver();
      return;
    }
    
    // Check bomb collision
    const bombIndex = this.bombs.findIndex(bomb => bomb.x === head.x && bomb.y === head.y);
    if (bombIndex !== -1) {
      this.callbacks.onBombHit();
      this.callbacks.onGameOver();
      return;
    }
    
    this.snake.unshift(head);
    
    // Check fruit collision
    const fruitIndex = this.fruits.findIndex(fruit => fruit.x === head.x && fruit.y === head.y);
    if (fruitIndex !== -1) {
      this.fruits.splice(fruitIndex, 1);
      this.callbacks.onScoreUpdate(10);
      this.callbacks.onFruitEaten();
      // Snake grows (don't remove tail)
    } else {
      // Remove tail if no fruit eaten
      this.snake.pop();
    }
  }

  private update(currentTime: number) {
    // Calculate frame delta time
    const frameDeltaTime = this.lastFrameTime === 0 ? 0 : currentTime - this.lastFrameTime;
    
    // Performance monitoring
    this.frameCount++;
    this.frameTime = frameDeltaTime;
    this.lastFrameTime = currentTime;
    
    // Update FPS every second
    if (currentTime - this.lastFpsUpdate >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastFpsUpdate));
      this.frameCount = 0;
      this.lastFpsUpdate = currentTime;
    }
    
    // Move snake based on difficulty speed (use separate timing)
    const moveDeltaTime = currentTime - this.lastMoveTime;
    if (moveDeltaTime >= this.difficultyConfig.gameSpeed) {
      this.moveSnake();
      this.lastMoveTime = currentTime;
    }
    
    // Update timers using frame delta time (not move delta time)
    // Only update timers after first frame to avoid large initial delta
    if (frameDeltaTime > 0 && frameDeltaTime < 100) { // Cap delta to prevent huge jumps
      // Update bomb spawn timer
      this.bombSpawnTimer -= frameDeltaTime;
      if (this.bombSpawnTimer <= 0) {
        this.spawnBombs();
        this.bombSpawnTimer = this.difficultyConfig.bombSpawnInterval;
      }
      
      // Update fruit spawn timer
      this.fruitSpawnTimer -= frameDeltaTime;
      if (this.fruitSpawnTimer <= 0) {
        this.spawnFruits();
        this.fruitSpawnTimer = FRUIT_SPAWN_INTERVAL;
      }
    }
  }

  private render() {
    // Clear canvas with optimized background clearing
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Draw performance info in debug mode
    if (import.meta.env.MODE === 'development') {
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = '12px monospace';
      this.ctx.fillText(`FPS: ${this.fps}`, 10, this.canvas.height - 40);
      this.ctx.fillText(`Frame: ${this.frameTime.toFixed(1)}ms`, 10, this.canvas.height - 25);
      this.ctx.fillText(`Snake: ${this.snake.length}`, 10, this.canvas.height - 10);
    }
    
    // Draw snake
    const snakeHeadColor = SNAKE_COLORS[this.snakeColor as keyof typeof SNAKE_COLORS] || SNAKE_COLORS.green;
    const bodyColor = this.darkenColor(snakeHeadColor, 0.8); // Compute once for performance
    
    this.snake.forEach((segment, index) => {
      const x = segment.x * GRID_SIZE;
      const y = segment.y * GRID_SIZE;
      
      // Head is slightly different
      if (index === 0) {
        this.ctx.fillStyle = snakeHeadColor;
        this.ctx.fillRect(x, y, GRID_SIZE - 1, GRID_SIZE - 1);
        
        // Draw eyes
        this.ctx.fillStyle = '#000';
        const eyeSize = 3;
        const eyeOffset = 5;
        
        switch (this.direction) {
          case 'up':
            this.ctx.fillRect(x + eyeOffset, y + 2, eyeSize, eyeSize);
            this.ctx.fillRect(x + GRID_SIZE - eyeOffset - eyeSize, y + 2, eyeSize, eyeSize);
            break;
          case 'down':
            this.ctx.fillRect(x + eyeOffset, y + GRID_SIZE - 5, eyeSize, eyeSize);
            this.ctx.fillRect(x + GRID_SIZE - eyeOffset - eyeSize, y + GRID_SIZE - 5, eyeSize, eyeSize);
            break;
          case 'left':
            this.ctx.fillRect(x + 2, y + eyeOffset, eyeSize, eyeSize);
            this.ctx.fillRect(x + 2, y + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
            break;
          case 'right':
            this.ctx.fillRect(x + GRID_SIZE - 5, y + eyeOffset, eyeSize, eyeSize);
            this.ctx.fillRect(x + GRID_SIZE - 5, y + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
            break;
        }
      } else {
        // Use pre-computed body color for performance
        this.ctx.fillStyle = bodyColor;
        this.ctx.fillRect(x, y, GRID_SIZE - 1, GRID_SIZE - 1);
      }
    });
    
    // Draw fruits
    this.ctx.fillStyle = '#ef4444';
    this.fruits.forEach(fruit => {
      const x = fruit.x * GRID_SIZE;
      const y = fruit.y * GRID_SIZE;
      
      // Draw fruit as circle
      this.ctx.beginPath();
      this.ctx.arc(x + GRID_SIZE/2, y + GRID_SIZE/2, GRID_SIZE/2 - 2, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Add a small stem
      this.ctx.fillStyle = '#22c55e';
      this.ctx.fillRect(x + GRID_SIZE/2 - 1, y + 2, 2, 4);
      this.ctx.fillStyle = '#ef4444';
    });
    
    // Draw bombs
    this.ctx.fillStyle = '#1f2937';
    this.bombs.forEach(bomb => {
      const x = bomb.x * GRID_SIZE;
      const y = bomb.y * GRID_SIZE;
      
      // Draw bomb as circle
      this.ctx.beginPath();
      this.ctx.arc(x + GRID_SIZE/2, y + GRID_SIZE/2, GRID_SIZE/2 - 2, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Add fuse
      this.ctx.strokeStyle = '#fbbf24';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(x + GRID_SIZE/2, y + 2);
      this.ctx.lineTo(x + GRID_SIZE/2 + 3, y - 2);
      this.ctx.stroke();
    });
  }

  private gameLoop = (currentTime: number) => {
    this.update(currentTime);
    this.render();
    
    this.gameLoopId = requestAnimationFrame(this.gameLoop);
  };

  public start() {
    console.log('Game loop starting'); // Debug logging
    const now = performance.now();
    this.lastMoveTime = now;
    this.lastFrameTime = now;
    this.lastFpsUpdate = now;
    this.gameLoopId = requestAnimationFrame(this.gameLoop);
  }

  public stop() {
    console.log('Game loop stopping'); // Debug logging
    if (this.gameLoopId) {
      cancelAnimationFrame(this.gameLoopId);
      this.gameLoopId = null;
    }
    
    // Clean up event listeners
    document.removeEventListener('keydown', this.handleKeyPress);
    this.canvas.removeEventListener('keydown', this.handleKeyPress);
  }
}
