// 弾クラス

import { Position, BulletType, BossBulletType } from './types';
import { BULLET_CONFIG, GAME_CONFIG, BOSS_CONFIG } from './constants';
import { isOutOfBounds, normalize } from './utils';

export class Bullet {
  position: Position;
  velocity: { vx: number; vy: number };
  type: BulletType;
  bossType?: BossBulletType;
  size: number;
  color: string;
  damage: number;
  isActive: boolean;
  angle: number; // 発射角度
  time: number; // 時間経過（波状弾などで使用）
  target?: Position; // 追尾弾用
  isMissile: boolean; // ミサイルかどうか
  homingStartTime?: number; // 追尾開始時間（ボスの追尾弾用）

  constructor(
    x: number,
    y: number,
    vx: number,
    vy: number,
    type: BulletType,
    color: string,
    bossType?: BossBulletType,
    isMissile: boolean = false
  ) {
    this.position = { x, y };
    const normalized = normalize(vx, vy);
    const speed = this.getSpeed(type);
    this.velocity = {
      vx: normalized.vx * speed,
      vy: normalized.vy * speed,
    };
    this.type = type;
    this.bossType = bossType;
    this.size = this.getSize(type);
    this.color = color;
    this.damage = this.getDamage(type);
    this.isActive = true;
    this.angle = Math.atan2(vy, vx);
    this.time = 0;
    this.isMissile = isMissile;
  }

  private getSpeed(type: BulletType): number {
    switch (type) {
      case 'player':
        return BULLET_CONFIG.PLAYER.SPEED;
      case 'enemy':
        return BULLET_CONFIG.ENEMY.SPEED;
      case 'boss':
        return BULLET_CONFIG.BOSS.SPEED;
    }
  }

  private getSize(type: BulletType): number {
    switch (type) {
      case 'player':
        return BULLET_CONFIG.PLAYER.SIZE;
      case 'enemy':
        return BULLET_CONFIG.ENEMY.SIZE;
      case 'boss':
        return BULLET_CONFIG.BOSS.SIZE;
    }
  }

  private getDamage(type: BulletType): number {
    switch (type) {
      case 'player':
        return BULLET_CONFIG.PLAYER.DAMAGE;
      case 'enemy':
        return BULLET_CONFIG.ENEMY.DAMAGE;
      case 'boss':
        return BULLET_CONFIG.BOSS.DAMAGE;
    }
  }

  update(playerPosition?: Position, enemies?: any[]): void {
    if (!this.isActive) return;

    this.time++;

    // ミサイルの追尾処理
    if (this.isMissile && enemies && enemies.length > 0) {
      // 最も近い敵を探す
      let nearestEnemy: any = null;
      let nearestDist = Infinity;
      for (const enemy of enemies) {
        if (!enemy.isActive) continue;
        const dx = enemy.position.x - this.position.x;
        const dy = enemy.position.y - this.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestEnemy = enemy;
        }
      }

      // 最も近い敵に向かって追尾
      if (nearestEnemy) {
        const dx = nearestEnemy.position.x - this.position.x;
        const dy = nearestEnemy.position.y - this.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0) {
          const turnRate = 0.08;
          const targetAngle = Math.atan2(dy, dx);
          let angleDiff = targetAngle - this.angle;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          this.angle += angleDiff * turnRate;
          const speed = BULLET_CONFIG.PLAYER.SPEED * 0.8; // ミサイルは少し遅め
          this.velocity.vx = Math.cos(this.angle) * speed;
          this.velocity.vy = Math.sin(this.angle) * speed;
        }
      }
      this.position.x += this.velocity.vx;
      this.position.y += this.velocity.vy;
    } else if (this.type === 'boss' && this.bossType) {
      // ボスの弾の特殊動作
      this.updateBossBullet(playerPosition);
    } else {
      // 通常の移動
      this.position.x += this.velocity.vx;
      this.position.y += this.velocity.vy;
    }

    // 画面外判定
    if (
      isOutOfBounds(
        this.position.x,
        this.position.y,
        GAME_CONFIG.CANVAS_WIDTH,
        GAME_CONFIG.CANVAS_HEIGHT
      )
    ) {
      this.isActive = false;
    }
  }

  private updateBossBullet(playerPosition?: Position): void {
    if (!this.bossType) return;

    switch (this.bossType) {
      case 'straight':
        // 直進弾
        this.position.x += this.velocity.vx;
        this.position.y += this.velocity.vy;
        break;

      case 'spread':
        // 拡散弾（通常の移動）
        this.position.x += this.velocity.vx;
        this.position.y += this.velocity.vy;
        break;

      case 'homing':
        // 追尾弾
        // 追尾開始時間を記録（初回のみ）
        if (this.homingStartTime === undefined) {
          this.homingStartTime = this.time;
        }
        
        // 一定時間経過後は消える
        if (this.time - this.homingStartTime >= BOSS_CONFIG.HOMING_DURATION) {
          this.isActive = false;
          break;
        }
        
        if (playerPosition) {
          const dx = playerPosition.x - this.position.x;
          const dy = playerPosition.y - this.position.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 0) {
            // 少しずつ自機に向かう
            const turnRate = 0.05;
            const targetAngle = Math.atan2(dy, dx);
            let angleDiff = targetAngle - this.angle;
            // 角度差を-πからπの範囲に正規化
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
            this.angle += angleDiff * turnRate;
            const speed = BULLET_CONFIG.BOSS.SPEED;
            this.velocity.vx = Math.cos(this.angle) * speed;
            this.velocity.vy = Math.sin(this.angle) * speed;
          }
        }
        this.position.x += this.velocity.vx;
        this.position.y += this.velocity.vy;
        break;

      case 'circular':
        // 円形弾（時計回りに回転）
        this.angle += 0.1;
        const speed = BULLET_CONFIG.BOSS.SPEED;
        this.velocity.vx = Math.cos(this.angle) * speed;
        this.velocity.vy = Math.sin(this.angle) * speed;
        this.position.x += this.velocity.vx;
        this.position.y += this.velocity.vy;
        break;

      case 'wave':
        // 波状弾
        const baseSpeed = BULLET_CONFIG.BOSS.SPEED;
        const waveAmplitude = 2;
        const waveFrequency = 0.1;
        const waveOffset = Math.sin(this.time * waveFrequency) * waveAmplitude;
        this.position.x += this.velocity.vx;
        this.position.y += this.velocity.vy + waveOffset;
        break;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;

    ctx.save();
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;

    if (this.isMissile) {
      // ミサイルは緑色の長方形
      const width = this.size * 2;
      const height = this.size;
      ctx.translate(this.position.x, this.position.y);
      ctx.rotate(this.angle);
      ctx.beginPath();
      ctx.rect(-width / 2, -height / 2, width, height);
      ctx.stroke();
    } else {
      // 通常の弾は円形
      ctx.beginPath();
      ctx.arc(this.position.x, this.position.y, this.size, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  getHitboxRadius(): number {
    return this.size;
  }
}

