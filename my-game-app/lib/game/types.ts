// ゲームの型定義

export interface Position {
  x: number;
  y: number;
  z?: number; // 3D座標用（オプショナル）
}

export interface Velocity {
  vx: number;
  vy: number;
}

export type EnemyType = 'square' | 'circle' | 'triangle';

export type BulletType = 'player' | 'enemy' | 'boss';

export type BossBulletType = 'straight' | 'spread' | 'homing' | 'circular' | 'wave';

export type PowerUpLevel = 0 | 1 | 2 | 3 | 4;

export interface GameState {
  score: number;
  stage: number;
  isGameOver: boolean;
  isPaused: boolean;
}

export interface ExplosionParticle {
  position: Position;
  velocity: Velocity;
  life: number;
  maxLife: number;
}

export interface KeyState {
  w: boolean;
  a: boolean;
  s: boolean;
  d: boolean;
  space: boolean;
}

