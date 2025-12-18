// パワーアップアイテムクラス

import { Position } from './types';
import { POWERUP_CONFIG, GAME_CONFIG } from './constants';
import { drawWireframeCircle, rotateY3D, rotateZ3D, project3D, distance } from './utils';

export class PowerUp {
  position: Position;
  size: number;
  color: string;
  isActive: boolean;
  rotation: number;

  constructor(x: number, y: number) {
    this.position = { x, y };
    this.size = POWERUP_CONFIG.SIZE;
    this.color = POWERUP_CONFIG.COLOR;
    this.isActive = true;
    this.rotation = 0;
  }

  update(playerPosition?: Position): void {
    if (!this.isActive) return;

    // 自機の近くにいる場合は吸引される
    if (playerPosition) {
      const dist = distance(this.position, playerPosition);
      if (dist < POWERUP_CONFIG.ATTRACTION_DISTANCE) {
        // 自機に向かって移動
        const dx = playerPosition.x - this.position.x;
        const dy = playerPosition.y - this.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0) {
          const speed = POWERUP_CONFIG.ATTRACTION_SPEED;
          this.position.x += (dx / dist) * speed;
          this.position.y += (dy / dist) * speed;
        }
      } else {
        // 通常の落下
        this.position.y += POWERUP_CONFIG.FALL_SPEED;
      }
    } else {
      // 通常の落下
      this.position.y += POWERUP_CONFIG.FALL_SPEED;
    }

    // 回転
    this.rotation += 0.05;

    // 画面外判定
    if (this.position.y > GAME_CONFIG.CANVAS_HEIGHT + this.size) {
      this.isActive = false;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;

    // 3Dワイヤーフレームで描画（球）
    drawWireframeCircle(
      ctx,
      this.position.x,
      this.position.y,
      this.size / 2,
      this.rotation,
      this.color
    );

    // 中心に3Dプラス記号を描画
    ctx.save();
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    
    const halfSize = this.size / 3;
    const depth = this.size / 4;
    
    // プラス記号の3D頂点
    const plusVertices = [
      // 縦線
      [0, -halfSize, -depth / 2],
      [0, halfSize, -depth / 2],
      [0, -halfSize, depth / 2],
      [0, halfSize, depth / 2],
      // 横線
      [-halfSize, 0, -depth / 2],
      [halfSize, 0, -depth / 2],
      [-halfSize, 0, depth / 2],
      [halfSize, 0, depth / 2],
    ];

    const projected = plusVertices.map(v => {
      let [vx, vy, vz] = v;
      const rotated = rotateY3D(vx, vy, vz, this.rotation);
      const rotated2 = rotateZ3D(rotated.x, rotated.y, rotated.z, this.rotation * 0.5);
      const proj = project3D(rotated2.x, rotated2.y, rotated2.z);
      return { x: proj.x + this.position.x, y: proj.y + this.position.y };
    });

    ctx.beginPath();
    // 縦線
    ctx.moveTo(projected[0].x, projected[0].y);
    ctx.lineTo(projected[1].x, projected[1].y);
    ctx.moveTo(projected[2].x, projected[2].y);
    ctx.lineTo(projected[3].x, projected[3].y);
    ctx.moveTo(projected[0].x, projected[0].y);
    ctx.lineTo(projected[2].x, projected[2].y);
    ctx.moveTo(projected[1].x, projected[1].y);
    ctx.lineTo(projected[3].x, projected[3].y);
    // 横線
    ctx.moveTo(projected[4].x, projected[4].y);
    ctx.lineTo(projected[5].x, projected[5].y);
    ctx.moveTo(projected[6].x, projected[6].y);
    ctx.lineTo(projected[7].x, projected[7].y);
    ctx.moveTo(projected[4].x, projected[4].y);
    ctx.lineTo(projected[6].x, projected[6].y);
    ctx.moveTo(projected[5].x, projected[5].y);
    ctx.lineTo(projected[7].x, projected[7].y);
    ctx.stroke();
    ctx.restore();
  }

  getHitboxRadius(): number {
    return this.size / 2;
  }
}

