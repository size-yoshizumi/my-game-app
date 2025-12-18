// 敵機クラス

import { Position, EnemyType } from './types';
import { ENEMY_CONFIG, GAME_CONFIG } from './constants';
import { Bullet } from './Bullet';
import {
  drawWireframeSquare,
  drawWireframeCircle,
  drawWireframeTriangle,
  angleBetween,
  random,
} from './utils';

export class Enemy {
  position: Position;
  type: EnemyType;
  hp: number;
  maxHp: number;
  rotation: number;
  rotationSpeed: number;
  fireCooldown: number;
  fireAngle: number; // 丸の敵用（時計回り連射）
  size: number;
  color: string;
  isActive: boolean;

  constructor(x: number, y: number, type: EnemyType) {
    this.position = { x, y };
    this.type = type;
    this.hp = ENEMY_CONFIG.HP;
    this.maxHp = ENEMY_CONFIG.HP;
    this.rotation = random(0, Math.PI * 2);
    this.rotationSpeed = random(
      ENEMY_CONFIG.ROTATION_SPEED_MIN,
      ENEMY_CONFIG.ROTATION_SPEED_MAX
    );
    // 回転方向をランダムに
    if (Math.random() < 0.5) {
      this.rotationSpeed = -this.rotationSpeed;
    }
    this.fireCooldown = 0;
    this.fireAngle = 0;
    this.size = this.getSize();
    this.color = this.getColor();
    this.isActive = true;
  }

  private getSize(): number {
    switch (this.type) {
      case 'square':
        return ENEMY_CONFIG.SQUARE.SIZE;
      case 'circle':
        return ENEMY_CONFIG.CIRCLE.SIZE;
      case 'triangle':
        return ENEMY_CONFIG.TRIANGLE.SIZE;
    }
  }

  private getColor(): string {
    switch (this.type) {
      case 'square':
        return ENEMY_CONFIG.SQUARE.COLOR;
      case 'circle':
        return ENEMY_CONFIG.CIRCLE.COLOR;
      case 'triangle':
        return ENEMY_CONFIG.TRIANGLE.COLOR;
    }
  }

  update(playerPosition: Position): void {
    if (!this.isActive) return;

    // 常に回転（ランダム方向）
    this.rotation += this.rotationSpeed;

    // 縦スクロールに合わせて下に移動
    this.position.y += GAME_CONFIG.SCROLL_SPEED;

    // クールダウン更新
    if (this.fireCooldown > 0) {
      this.fireCooldown--;
    }

    // 画面外判定
    if (this.position.y > GAME_CONFIG.CANVAS_HEIGHT + this.size) {
      this.isActive = false;
    }
  }

  fire(playerPosition: Position): Bullet[] {
    if (!this.isActive || this.fireCooldown > 0) return [];

    const bullets: Bullet[] = [];

    switch (this.type) {
      case 'square':
        // 自機狙いの速い弾を連続発射
        const angle = angleBetween(this.position, playerPosition);
        bullets.push(
          new Bullet(
            this.position.x,
            this.position.y,
            Math.cos(angle),
            Math.sin(angle),
            'enemy',
            this.color
          )
        );
        this.fireCooldown = ENEMY_CONFIG.SQUARE.FIRE_RATE;
        break;

      case 'circle':
        // 自機狙いではない弾を時計回りに連射
        this.fireAngle += Math.PI / 6; // 30度ずつ回転
        bullets.push(
          new Bullet(
            this.position.x,
            this.position.y,
            Math.cos(this.fireAngle),
            Math.sin(this.fireAngle),
            'enemy',
            this.color
          )
        );
        this.fireCooldown = ENEMY_CONFIG.CIRCLE.FIRE_RATE;
        break;

      case 'triangle':
        // 自機狙いの3way弾を発射
        const baseAngle = angleBetween(this.position, playerPosition);
        const spread = Math.PI / 12; // 15度
        for (let i = -1; i <= 1; i++) {
          const angle = baseAngle + i * spread;
          bullets.push(
            new Bullet(
              this.position.x,
              this.position.y,
              Math.cos(angle),
              Math.sin(angle),
              'enemy',
              this.color
            )
          );
        }
        this.fireCooldown = ENEMY_CONFIG.TRIANGLE.FIRE_RATE;
        break;
    }

    return bullets;
  }

  takeDamage(damage: number): void {
    this.hp -= damage;
    if (this.hp <= 0) {
      this.hp = 0;
      this.isActive = false;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;

    switch (this.type) {
      case 'square':
        drawWireframeSquare(
          ctx,
          this.position.x,
          this.position.y,
          this.size,
          this.rotation,
          this.color
        );
        break;
      case 'circle':
        drawWireframeCircle(
          ctx,
          this.position.x,
          this.position.y,
          this.size / 2,
          this.rotation,
          this.color
        );
        break;
      case 'triangle':
        drawWireframeTriangle(
          ctx,
          this.position.x,
          this.position.y,
          this.size,
          this.rotation,
          this.color
        );
        break;
    }
  }

  getHitboxRadius(): number {
    return this.size / 2;
  }
}


