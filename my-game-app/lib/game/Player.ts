// 自機クラス

import { Position, PowerUpLevel, KeyState } from './types';
import { PLAYER_CONFIG, POWERUP_LEVELS, GAME_CONFIG, BULLET_CONFIG } from './constants';
import { Bullet } from './Bullet';
import { drawWireframeCursor, degToRad } from './utils';

export class Player {
  position: Position;
  hp: number;
  maxHp: number;
  powerUpLevel: PowerUpLevel;
  rotation: number; // ドリル回転角度
  fireCooldown: number;
  missileCooldown: number; // レベル4の追尾ミサイル用
  size: number;
  color: string;
  isActive: boolean;

  constructor(x: number, y: number) {
    this.position = { x, y };
    this.hp = PLAYER_CONFIG.HP;
    this.maxHp = PLAYER_CONFIG.HP;
    this.powerUpLevel = 0;
    this.rotation = 0;
    this.fireCooldown = 0;
    this.missileCooldown = 0;
    this.size = PLAYER_CONFIG.SIZE;
    this.color = PLAYER_CONFIG.COLOR;
    this.isActive = true;
  }

  update(keys: KeyState, canvasWidth: number, canvasHeight: number): void {
    if (!this.isActive) return;

    // WASDキーで移動
    let vx = 0;
    let vy = 0;

    if (keys.w) vy -= PLAYER_CONFIG.SPEED;
    if (keys.s) vy += PLAYER_CONFIG.SPEED;
    if (keys.a) vx -= PLAYER_CONFIG.SPEED;
    if (keys.d) vx += PLAYER_CONFIG.SPEED;

    // 斜め移動の速度調整
    if (vx !== 0 && vy !== 0) {
      vx *= 0.707; // 1/√2
      vy *= 0.707;
    }

    this.position.x += vx;
    this.position.y += vy;

    // 画面端で止まる
    this.position.x = Math.max(
      this.size / 2,
      Math.min(canvasWidth - this.size / 2, this.position.x)
    );
    this.position.y = Math.max(
      this.size / 2,
      Math.min(canvasHeight - this.size / 2, this.position.y)
    );

    // ドリル回転（先端から底を中心軸として回転）
    this.rotation += PLAYER_CONFIG.ROTATION_SPEED;

    // クールダウン更新
    if (this.fireCooldown > 0) {
      this.fireCooldown--;
    }
    if (this.missileCooldown > 0) {
      this.missileCooldown--;
    }
  }

  fire(): Bullet[] {
    if (!this.isActive || this.fireCooldown > 0) return [];

    const bullets: Bullet[] = [];
    const level = POWERUP_LEVELS[this.powerUpLevel];
    const fireAngle = -Math.PI / 2; // 上方向

    // レベル2以上で3way弾
    if (this.powerUpLevel >= 2) {
      // 3way発射
      const angles = [
        fireAngle - degToRad(level.ANGLE_SPREAD),
        fireAngle,
        fireAngle + degToRad(level.ANGLE_SPREAD),
      ];
      for (const angle of angles) {
        bullets.push(
          new Bullet(
            this.position.x,
            this.position.y,
            Math.cos(angle),
            Math.sin(angle),
            'player',
            BULLET_CONFIG.PLAYER.COLOR,
            undefined,
            false
          )
        );
      }
    } else {
      // 通常発射
      bullets.push(
        new Bullet(
          this.position.x,
          this.position.y,
          Math.cos(fireAngle),
          Math.sin(fireAngle),
          'player',
          BULLET_CONFIG.PLAYER.COLOR,
          undefined,
          false
        )
      );
    }

    this.fireCooldown = level.FIRE_RATE;
    return bullets;
  }

  fireMissile(): Bullet | null {
    // レベル4の追尾ミサイル
    if (this.powerUpLevel < 4 || this.missileCooldown > 0) return null;

    this.missileCooldown = POWERUP_LEVELS[4].MISSILE_INTERVAL!;
    // 正面から発射（上方向）
    return new Bullet(
      this.position.x,
      this.position.y,
      0,
      -1,
      'player',
      BULLET_CONFIG.PLAYER.COLOR,
      undefined,
      true // ミサイルフラグ
    );
  }

  takeDamage(damage: number): void {
    this.hp -= damage;
    if (this.hp <= 0) {
      this.hp = 0;
      this.isActive = false;
    }
  }

  powerUp(): void {
    if (this.powerUpLevel < 4) {
      this.powerUpLevel = (this.powerUpLevel + 1) as PowerUpLevel;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;

    // 自機のワイヤーフレーム描画
    drawWireframeCursor(
      ctx,
      this.position.x,
      this.position.y,
      this.size,
      this.rotation,
      this.color
    );

    // やられ判定を可視化（自機サイズの約1/3の円）
    ctx.save();
    ctx.strokeStyle = PLAYER_CONFIG.HITBOX_COLOR;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]); // 点線
    ctx.beginPath();
    ctx.arc(
      this.position.x,
      this.position.y,
      PLAYER_CONFIG.HITBOX_RADIUS,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
  }

  getHitboxRadius(): number {
    return PLAYER_CONFIG.HITBOX_RADIUS;
  }

  reset(x: number, y: number): void {
    this.position = { x, y };
    this.hp = this.maxHp;
    this.powerUpLevel = 0;
    this.rotation = 0;
    this.fireCooldown = 0;
    this.missileCooldown = 0;
    this.isActive = true;
  }
}

