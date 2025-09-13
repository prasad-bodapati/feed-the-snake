import { Position, Direction, GameCallbacks, DifficultyLevel, DifficultyConfig, PowerUp, PowerUpType, ActivePowerUp, Particle, ParticleType, ScreenShake, ScorePopup } from './types';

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
  private powerUps: PowerUp[] = [];
  private activePowerUps: ActivePowerUp[] = [];
  private score = 0;
  private scoreMultiplier = 1;
  private isInvincible = false;
  private timeSlowActive = false;
  
  // Visual effects state
  private particles: Particle[] = [];
  private screenShake: ScreenShake | null = null;
  private scorePopups: ScorePopup[] = [];
  private cameraOffset = { x: 0, y: 0 };
  
  // Timers
  private gameLoopId: number | null = null;
  private lastMoveTime = 0;
  private lastFrameTime = 0;
  private fruitSpawnTimer = 0;
  private bombSpawnTimer = 0;
  private powerUpSpawnTimer = 0;
  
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
    this.powerUpSpawnTimer = 15000; // Power-ups spawn every 15 seconds
    this.initializePowerUpSystem();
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

  // ============ PARTICLE SYSTEM ============
  private createParticles(x: number, y: number, type: ParticleType, count: number = 8, color: string = '#ffffff') {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 2 + Math.random() * 3;
      const size = 2 + Math.random() * 3;
      const life = 800 + Math.random() * 400;
      
      const particle: Particle = {
        id: `${type}_${Date.now()}_${i}`,
        type,
        x: x * GRID_SIZE + GRID_SIZE / 2,
        y: y * GRID_SIZE + GRID_SIZE / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        color,
        life,
        maxLife: life,
        alpha: 1
      };
      
      this.particles.push(particle);
    }
  }

  private createSparkleParticles(x: number, y: number, count: number = 12) {
    const sparkleColors = ['#ffd700', '#ffff00', '#ffffff', '#ff69b4', '#00ffff'];
    
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 2;
      const size = 1 + Math.random() * 2;
      const life = 1000 + Math.random() * 500;
      const color = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
      
      const particle: Particle = {
        id: `sparkle_${Date.now()}_${i}`,
        type: 'sparkle',
        x: x * GRID_SIZE + GRID_SIZE / 2,
        y: y * GRID_SIZE + GRID_SIZE / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        color,
        life,
        maxLife: life,
        alpha: 1
      };
      
      this.particles.push(particle);
    }
  }

  private updateParticles(deltaTime: number) {
    this.particles = this.particles.filter(particle => {
      // Update position
      particle.x += particle.vx;
      particle.y += particle.vy;
      
      // Apply gravity for some particles
      if (particle.type === 'fruit' || particle.type === 'bomb') {
        particle.vy += 0.1; // gravity
      }
      
      // Update life and alpha
      particle.life -= deltaTime;
      particle.alpha = Math.max(0, particle.life / particle.maxLife);
      
      // Add some sparkle effect for sparkle particles
      if (particle.type === 'sparkle') {
        particle.size = Math.sin(Date.now() * 0.01 + parseFloat(particle.id.split('_')[2])) * 1.5 + 2;
      }
      
      return particle.life > 0;
    });
  }

  private renderParticles() {
    this.particles.forEach(particle => {
      this.ctx.save();
      this.ctx.globalAlpha = particle.alpha;
      
      switch (particle.type) {
        case 'fruit':
          // Render as small circles with gradient
          const gradient = this.ctx.createRadialGradient(
            particle.x, particle.y, 0,
            particle.x, particle.y, particle.size
          );
          gradient.addColorStop(0, particle.color);
          gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
          
          this.ctx.fillStyle = gradient;
          this.ctx.beginPath();
          this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          this.ctx.fill();
          break;
          
        case 'bomb':
          // Render as fiery particles
          this.ctx.fillStyle = particle.color;
          this.ctx.beginPath();
          this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          this.ctx.fill();
          
          // Add glow effect
          this.ctx.shadowColor = particle.color;
          this.ctx.shadowBlur = 10;
          this.ctx.beginPath();
          this.ctx.arc(particle.x, particle.y, particle.size * 0.5, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.shadowBlur = 0;
          break;
          
        case 'sparkle':
          // Render as star-like sparkles
          this.ctx.fillStyle = particle.color;
          this.ctx.strokeStyle = particle.color;
          this.ctx.lineWidth = 1;
          
          const size = particle.size;
          this.ctx.beginPath();
          this.ctx.moveTo(particle.x - size, particle.y);
          this.ctx.lineTo(particle.x + size, particle.y);
          this.ctx.moveTo(particle.x, particle.y - size);
          this.ctx.lineTo(particle.x, particle.y + size);
          this.ctx.stroke();
          break;
          
        case 'powerup':
          // Render as glowing orbs
          this.ctx.fillStyle = particle.color;
          this.ctx.shadowColor = particle.color;
          this.ctx.shadowBlur = 8;
          this.ctx.beginPath();
          this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.shadowBlur = 0;
          break;
      }
      
      this.ctx.restore();
    });
  }

  // ============ SCREEN SHAKE ============
  private startScreenShake(intensity: number, duration: number) {
    this.screenShake = {
      intensity,
      duration,
      remaining: duration
    };
  }

  private updateScreenShake(deltaTime: number) {
    if (!this.screenShake) return;
    
    this.screenShake.remaining -= deltaTime;
    
    if (this.screenShake.remaining <= 0) {
      this.screenShake = null;
      this.cameraOffset = { x: 0, y: 0 };
    } else {
      // Calculate shake offset
      const intensity = (this.screenShake.remaining / this.screenShake.duration) * this.screenShake.intensity;
      this.cameraOffset.x = (Math.random() - 0.5) * intensity * 2;
      this.cameraOffset.y = (Math.random() - 0.5) * intensity * 2;
    }
  }

  // ============ SCORE POPUPS ============
  private createScorePopup(x: number, y: number, points: number, color: string = '#00ff00') {
    const popup: ScorePopup = {
      id: `score_${Date.now()}_${Math.random()}`,
      x: x * GRID_SIZE + GRID_SIZE / 2,
      y: y * GRID_SIZE + GRID_SIZE / 2,
      points,
      life: 1500,
      maxLife: 1500,
      color
    };
    
    this.scorePopups.push(popup);
  }

  private updateScorePopups(deltaTime: number) {
    this.scorePopups = this.scorePopups.filter(popup => {
      popup.life -= deltaTime;
      popup.y -= 1; // Float upwards
      return popup.life > 0;
    });
  }

  private renderScorePopups() {
    this.scorePopups.forEach(popup => {
      const alpha = popup.life / popup.maxLife;
      this.ctx.save();
      this.ctx.globalAlpha = alpha;
      this.ctx.fillStyle = popup.color;
      this.ctx.strokeStyle = '#000000';
      this.ctx.lineWidth = 2;
      this.ctx.font = 'bold 16px Arial';
      this.ctx.textAlign = 'center';
      
      const text = `+${popup.points}`;
      this.ctx.strokeText(text, popup.x + this.cameraOffset.x, popup.y + this.cameraOffset.y);
      this.ctx.fillText(text, popup.x + this.cameraOffset.x, popup.y + this.cameraOffset.y);
      
      this.ctx.restore();
    });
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

  private initializePowerUpSystem() {
    this.powerUps = [];
    this.activePowerUps = [];
    this.scoreMultiplier = 1;
    this.isInvincible = false;
    this.timeSlowActive = false;
  }

  private spawnPowerUp() {
    // Limit to 3 power-ups on screen at once
    if (this.powerUps.length >= 3) {
      return;
    }

    const powerUpTypes: PowerUpType[] = ['invincibility', 'scoreMultiplier', 'slowTime'];
    const randomType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
    
    const position = this.getRandomPosition();
    if (!position) return;

    const powerUp: PowerUp = {
      id: `powerup_${Date.now()}_${Math.random()}`,
      type: randomType,
      position,
      duration: this.getPowerUpDuration(randomType),
      value: this.getPowerUpValue(randomType)
    };

    this.powerUps.push(powerUp);
    console.log(`Power-up spawned: ${randomType} at (${position.x}, ${position.y})`);
  }

  private getPowerUpDuration(type: PowerUpType): number {
    switch (type) {
      case 'invincibility': return 5000; // 5 seconds
      case 'scoreMultiplier': return 10000; // 10 seconds
      case 'slowTime': return 8000; // 8 seconds
      default: return 5000;
    }
  }

  private getPowerUpValue(type: PowerUpType): number {
    switch (type) {
      case 'invincibility': return 1;
      case 'scoreMultiplier': return 2; // 2x multiplier
      case 'slowTime': return 0.5; // 50% slower
      default: return 1;
    }
  }

  private activatePowerUp(powerUp: PowerUp) {
    // Remove existing power-up of same type
    this.activePowerUps = this.activePowerUps.filter(active => active.type !== powerUp.type);
    
    // Add new active power-up
    const activePowerUp: ActivePowerUp = {
      type: powerUp.type,
      remaining: powerUp.duration,
      value: powerUp.value
    };
    
    this.activePowerUps.push(activePowerUp);
    
    // Apply immediate effects
    this.applyPowerUpEffect(powerUp.type, powerUp.value);
    
    console.log(`Power-up activated: ${powerUp.type} for ${powerUp.duration}ms`);
  }

  private applyPowerUpEffect(type: PowerUpType, value: number) {
    switch (type) {
      case 'invincibility':
        this.isInvincible = true;
        break;
      case 'scoreMultiplier':
        this.scoreMultiplier = value;
        break;
      case 'slowTime':
        this.timeSlowActive = true;
        break;
    }
  }

  private updateActivePowerUps(deltaTime: number) {
    this.activePowerUps = this.activePowerUps.filter(powerUp => {
      powerUp.remaining -= deltaTime;
      
      if (powerUp.remaining <= 0) {
        // Power-up expired, remove its effects
        this.removePowerUpEffect(powerUp.type);
        console.log(`Power-up expired: ${powerUp.type}`);
        return false;
      }
      return true;
    });
  }

  private removePowerUpEffect(type: PowerUpType) {
    switch (type) {
      case 'invincibility':
        this.isInvincible = false;
        break;
      case 'scoreMultiplier':
        this.scoreMultiplier = 1;
        break;
      case 'slowTime':
        this.timeSlowActive = false;
        break;
    }
  }

  public getActivePowerUps(): ActivePowerUp[] {
    return [...this.activePowerUps];
  }

  public getSnakeLength(): number {
    return this.snake.length;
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
    
    // Check power-ups
    if (this.powerUps.some(powerUp => powerUp.position.x === pos.x && powerUp.position.y === pos.y)) {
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
      // Create explosion particles at collision point
      this.createParticles(this.snake[0].x, this.snake[0].y, 'bomb', 15, '#ff4444');
      this.startScreenShake(8, 300);
      this.callbacks.onGameOver();
      return;
    }
    
    // Check self collision
    if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      // Create self-collision particles
      this.createParticles(head.x, head.y, 'bomb', 12, '#ff6666');
      this.startScreenShake(6, 250);
      this.callbacks.onGameOver();
      return;
    }
    
    // Check bomb collision (only if not invincible)
    const bombIndex = this.bombs.findIndex(bomb => bomb.x === head.x && bomb.y === head.y);
    if (bombIndex !== -1 && !this.isInvincible) {
      // Create bomb explosion particles
      this.createParticles(head.x, head.y, 'bomb', 20, '#ff4444');
      this.createParticles(head.x, head.y, 'bomb', 15, '#ff8800');
      this.startScreenShake(12, 400);
      this.callbacks.onBombHit();
      this.callbacks.onGameOver();
      return;
    } else if (bombIndex !== -1 && this.isInvincible) {
      // Remove bomb if invincible and create different particles
      this.bombs.splice(bombIndex, 1);
      this.createSparkleParticles(head.x, head.y, 10);
      this.createScorePopup(head.x, head.y, 50, '#ffd700');
    }
    
    // Check power-up collision
    const powerUpIndex = this.powerUps.findIndex(powerUp => 
      powerUp.position.x === head.x && powerUp.position.y === head.y
    );
    if (powerUpIndex !== -1) {
      const powerUp = this.powerUps[powerUpIndex];
      this.powerUps.splice(powerUpIndex, 1);
      
      // Create power-up specific particles
      let particleColor = '#ffffff';
      switch (powerUp.type) {
        case 'invincibility':
          particleColor = '#ffd700';
          break;
        case 'scoreMultiplier':
          particleColor = '#10b981';
          break;
        case 'slowTime':
          particleColor = '#3b82f6';
          break;
      }
      
      this.createParticles(powerUp.position.x, powerUp.position.y, 'powerup', 12, particleColor);
      this.createSparkleParticles(powerUp.position.x, powerUp.position.y, 15);
      this.createScorePopup(powerUp.position.x, powerUp.position.y, 100, particleColor);
      this.activatePowerUp(powerUp);
      
      // Use specific power-up callback if available, otherwise use fruit eaten callback
      if (this.callbacks.onPowerUpCollected) {
        this.callbacks.onPowerUpCollected();
      } else {
        this.callbacks.onFruitEaten();
      }
    }
    
    this.snake.unshift(head);
    
    // Check fruit collision
    const fruitIndex = this.fruits.findIndex(fruit => fruit.x === head.x && fruit.y === head.y);
    if (fruitIndex !== -1) {
      const fruit = this.fruits[fruitIndex];
      this.fruits.splice(fruitIndex, 1);
      
      const points = 10 * this.scoreMultiplier;
      
      // Create fruit eating particles
      this.createParticles(fruit.x, fruit.y, 'fruit', 10, '#22c55e');
      this.createParticles(fruit.x, fruit.y, 'fruit', 6, '#ef4444');
      
      // Create score popup
      const popupColor = this.scoreMultiplier > 1 ? '#ffd700' : '#00ff00';
      this.createScorePopup(fruit.x, fruit.y, points, popupColor);
      
      this.callbacks.onScoreUpdate(points);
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
    
    // Calculate effective game speed (considering time slow effect)
    const effectiveGameSpeed = this.timeSlowActive ? 
      this.difficultyConfig.gameSpeed * 2 : // Slower when time slow is active
      this.difficultyConfig.gameSpeed;
    
    // Move snake based on effective speed
    const moveDeltaTime = currentTime - this.lastMoveTime;
    if (moveDeltaTime >= effectiveGameSpeed) {
      this.moveSnake();
      this.lastMoveTime = currentTime;
    }
    
    // Update timers using frame delta time (not move delta time)
    // Only update timers after first frame to avoid large initial delta
    if (frameDeltaTime > 0 && frameDeltaTime < 100) { // Cap delta to prevent huge jumps
      // Update visual effects
      this.updateParticles(frameDeltaTime);
      this.updateScreenShake(frameDeltaTime);
      this.updateScorePopups(frameDeltaTime);
      
      // Update active power-ups
      this.updateActivePowerUps(frameDeltaTime);
      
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
      
      // Update power-up spawn timer
      this.powerUpSpawnTimer -= frameDeltaTime;
      if (this.powerUpSpawnTimer <= 0) {
        this.spawnPowerUp();
        this.powerUpSpawnTimer = 15000; // 15 seconds
      }
    }
  }

  private render() {
    // Apply screen shake by translating the entire canvas
    this.ctx.save();
    this.ctx.translate(this.cameraOffset.x, this.cameraOffset.y);
    
    // Clear canvas with optimized background clearing
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.fillRect(-this.cameraOffset.x, -this.cameraOffset.y, this.canvas.width, this.canvas.height);
    
    // Draw performance info in debug mode (not affected by shake)
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transformation for UI
    if (import.meta.env.MODE === 'development') {
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = '12px monospace';
      this.ctx.fillText(`FPS: ${this.fps}`, 10, this.canvas.height - 55);
      this.ctx.fillText(`Frame: ${this.frameTime.toFixed(1)}ms`, 10, this.canvas.height - 40);
      this.ctx.fillText(`Snake: ${this.snake.length}`, 10, this.canvas.height - 25);
      this.ctx.fillText(`Particles: ${this.particles.length}`, 10, this.canvas.height - 10);
    }
    this.ctx.restore();
    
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
    
    // Draw power-ups
    this.powerUps.forEach(powerUp => {
      const x = powerUp.position.x * GRID_SIZE;
      const y = powerUp.position.y * GRID_SIZE;
      const centerX = x + GRID_SIZE/2;
      const centerY = y + GRID_SIZE/2;
      
      // Set power-up specific colors and shapes
      switch (powerUp.type) {
        case 'invincibility':
          // Gold shield-like shape
          this.ctx.fillStyle = '#ffd700';
          this.ctx.strokeStyle = '#b8860b';
          this.ctx.lineWidth = 2;
          
          // Draw shield background
          this.ctx.beginPath();
          this.ctx.arc(centerX, centerY, GRID_SIZE/2 - 2, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.stroke();
          
          // Draw shield symbol
          this.ctx.fillStyle = '#ffffff';
          this.ctx.fillRect(centerX - 2, centerY - 6, 4, 8);
          this.ctx.fillRect(centerX - 6, centerY - 2, 12, 4);
          break;
          
        case 'scoreMultiplier':
          // Green star-like shape
          this.ctx.fillStyle = '#10b981';
          this.ctx.strokeStyle = '#059669';
          this.ctx.lineWidth = 2;
          
          // Draw star background
          this.ctx.beginPath();
          const starRadius = GRID_SIZE/2 - 2;
          for (let i = 0; i < 10; i++) {
            const angle = (i * Math.PI) / 5;
            const radius = i % 2 === 0 ? starRadius : starRadius * 0.5;
            const pointX = centerX + Math.cos(angle) * radius;
            const pointY = centerY + Math.sin(angle) * radius;
            
            if (i === 0) {
              this.ctx.moveTo(pointX, pointY);
            } else {
              this.ctx.lineTo(pointX, pointY);
            }
          }
          this.ctx.closePath();
          this.ctx.fill();
          this.ctx.stroke();
          
          // Draw "2x" text
          this.ctx.fillStyle = '#ffffff';
          this.ctx.font = '8px Arial';
          this.ctx.textAlign = 'center';
          this.ctx.fillText('2x', centerX, centerY + 2);
          break;
          
        case 'slowTime':
          // Blue clock-like shape
          this.ctx.fillStyle = '#3b82f6';
          this.ctx.strokeStyle = '#1d4ed8';
          this.ctx.lineWidth = 2;
          
          // Draw clock background
          this.ctx.beginPath();
          this.ctx.arc(centerX, centerY, GRID_SIZE/2 - 2, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.stroke();
          
          // Draw clock hands
          this.ctx.strokeStyle = '#ffffff';
          this.ctx.lineWidth = 1;
          this.ctx.beginPath();
          // Hour hand
          this.ctx.moveTo(centerX, centerY);
          this.ctx.lineTo(centerX, centerY - 4);
          // Minute hand
          this.ctx.moveTo(centerX, centerY);
          this.ctx.lineTo(centerX + 3, centerY - 2);
          this.ctx.stroke();
          
          // Draw clock dots
          this.ctx.fillStyle = '#ffffff';
          for (let i = 0; i < 12; i++) {
            const angle = (i * Math.PI) / 6;
            const dotX = centerX + Math.cos(angle - Math.PI/2) * (GRID_SIZE/2 - 4);
            const dotY = centerY + Math.sin(angle - Math.PI/2) * (GRID_SIZE/2 - 4);
            this.ctx.fillRect(dotX - 0.5, dotY - 0.5, 1, 1);
          }
          break;
      }
    });
    
    // Add visual effects for active power-ups on the snake
    if (this.isInvincible) {
      // Add golden glow effect to snake
      this.snake.forEach((segment, index) => {
        const x = segment.x * GRID_SIZE;
        const y = segment.y * GRID_SIZE;
        
        // Draw pulsing golden outline
        const pulseIntensity = 0.7 + 0.3 * Math.sin(Date.now() * 0.01);
        this.ctx.strokeStyle = `rgba(255, 215, 0, ${pulseIntensity})`;
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(x - 2, y - 2, GRID_SIZE + 3, GRID_SIZE + 3);
        
        // Add inner glow
        this.ctx.strokeStyle = `rgba(255, 255, 255, ${pulseIntensity * 0.5})`;
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x - 1, y - 1, GRID_SIZE + 1, GRID_SIZE + 1);
      });
    }
    
    // Add time slow visual effect
    if (this.timeSlowActive) {
      this.snake.forEach((segment, index) => {
        const x = segment.x * GRID_SIZE;
        const y = segment.y * GRID_SIZE;
        
        // Draw blue time-slow outline
        const pulseIntensity = 0.5 + 0.5 * Math.sin(Date.now() * 0.005);
        this.ctx.strokeStyle = `rgba(59, 130, 246, ${pulseIntensity})`;
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x - 1, y - 1, GRID_SIZE + 1, GRID_SIZE + 1);
      });
    }
    
    // Render particles (below UI elements)
    this.renderParticles();
    
    // Render score popups (above everything)
    this.renderScorePopups();
    
    // Restore canvas transformation
    this.ctx.restore();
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
