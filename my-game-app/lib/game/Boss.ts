// ボスクラス

import { Position, BossBulletType } from './types';
import { BOSS_CONFIG, GAME_CONFIG } from './constants';
import { Bullet } from './Bullet';
import {
  drawWireframeIcosahedron,
  angleBetween,
} from './utils';
import { ICOSAHEDRON_VERTICES, ICOSAHEDRON_EDGES } from './constants';

export class Boss {
  position: Position;
  hp: number;
  maxHp: number;
  rotation: number;
  fireCooldown: number;
  attackPatternTimer: number;
  currentAttackPattern: BossBulletType;
  attackPatterns: BossBulletType[];
  size: number;
  color: string;
  isActive: boolean;

  constructor(x: number, y: number) {
    this.position = { x, y };
    this.hp = BOSS_CONFIG.HP;
    this.maxHp = BOSS_CONFIG.HP;
    this.rotation = 0;
    this.fireCooldown = 0;
    this.attackPatternTimer = 0;
    this.attackPatterns = ['straight', 'spread', 'homing', 'circular', 'wave'];
    this.currentAttackPattern = this.attackPatterns[0];
    this.size = BOSS_CONFIG.SIZE;
    this.color = BOSS_CONFIG.COLOR;
    this.isActive = true;
  }

  update(): void {
    if (!this.isActive) return;

    // 回転
    this.rotation += BOSS_CONFIG.ROTATION_SPEED;

    // クールダウン更新
    if (this.fireCooldown > 0) {
      this.fireCooldown--;
    }

    // 攻撃パターン切り替え
    this.attackPatternTimer++;
    if (this.attackPatternTimer >= BOSS_CONFIG.ATTACK_PATTERN_INTERVAL) {
      this.attackPatternTimer = 0;
      const currentIndex = this.attackPatterns.indexOf(this.currentAttackPattern);
      const nextIndex = (currentIndex + 1) % this.attackPatterns.length;
      this.currentAttackPattern = this.attackPatterns[nextIndex];
    }
  }

  fire(playerPosition: Position): Bullet[] {
    if (!this.isActive || this.fireCooldown > 0) return [];

    const bullets: Bullet[] = [];
    const fireRate = 30; // フレーム間隔

    switch (this.currentAttackPattern) {
      case 'straight':
        // 直進弾（高速）
        const angle = angleBetween(this.position, playerPosition);
        bullets.push(
          new Bullet(
            this.position.x,
            this.position.y,
            Math.cos(angle),
            Math.sin(angle),
            'boss',
            this.color,
            'straight'
          )
        );
        this.fireCooldown = fireRate;
        break;

      case 'spread':
        // 拡散弾（複数方向に同時発射）
        const baseAngle = angleBetween(this.position, playerPosition);
        for (let i = -2; i <= 2; i++) {
          const spreadAngle = baseAngle + (i * Math.PI) / 12; // 15度ずつ
          bullets.push(
            new Bullet(
              this.position.x,
              this.position.y,
              Math.cos(spreadAngle),
              Math.sin(spreadAngle),
              'boss',
              this.color,
              'spread'
            )
          );
        }
        this.fireCooldown = fireRate * 2;
        break;

      case 'homing':
        // 追尾弾
        const homingAngle = angleBetween(this.position, playerPosition);
        bullets.push(
          new Bullet(
            this.position.x,
            this.position.y,
            Math.cos(homingAngle),
            Math.sin(homingAngle),
            'boss',
            this.color,
            'homing'
          )
        );
        this.fireCooldown = fireRate;
        break;

      case 'circular':
        // 円形弾（時計回りに回転しながら発射）
        const circularAngle = this.rotation * 2; // 回転に合わせて発射
        bullets.push(
          new Bullet(
            this.position.x,
            this.position.y,
            Math.cos(circularAngle),
            Math.sin(circularAngle),
            'boss',
            this.color,
            'circular'
          )
        );
        this.fireCooldown = fireRate / 2;
        break;

      case 'wave':
        // 波状弾
        const waveAngle = angleBetween(this.position, playerPosition);
        bullets.push(
          new Bullet(
            this.position.x,
            this.position.y,
            Math.cos(waveAngle),
            Math.sin(waveAngle),
            'boss',
            this.color,
            'wave'
          )
        );
        this.fireCooldown = fireRate;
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

    // 正二十面体をワイヤーフレームで描画
    drawWireframeIcosahedron(
      ctx,
      this.position.x,
      this.position.y,
      this.size,
      this.rotation,
      this.color,
      ICOSAHEDRON_VERTICES,
      ICOSAHEDRON_EDGES
    );
  }

  getHitboxRadius(): number {
    return this.size / 2;
  }
}

