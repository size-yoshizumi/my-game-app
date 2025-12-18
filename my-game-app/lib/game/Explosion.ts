// 爆発エフェクトクラス

import { Position, ExplosionParticle } from './types';
import { EFFECT_CONFIG } from './constants';
import { random } from './utils';

export class Explosion {
  particles: ExplosionParticle[];
  position: Position;
  color: string;
  isActive: boolean;

  constructor(x: number, y: number, color: string) {
    this.position = { x, y };
    this.color = color;
    this.particles = [];
    this.isActive = true;

    // パーティクルを生成
    for (let i = 0; i < EFFECT_CONFIG.EXPLOSION_PARTICLES; i++) {
      const angle = (Math.PI * 2 * i) / EFFECT_CONFIG.EXPLOSION_PARTICLES;
      const speed = random(1, EFFECT_CONFIG.EXPLOSION_SPEED);
      this.particles.push({
        position: { x, y },
        velocity: {
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
        },
        life: EFFECT_CONFIG.EXPLOSION_LIFE,
        maxLife: EFFECT_CONFIG.EXPLOSION_LIFE,
      });
    }
  }

  update(): void {
    if (!this.isActive) return;

    let activeCount = 0;
    for (const particle of this.particles) {
      if (particle.life > 0) {
        particle.position.x += particle.velocity.vx;
        particle.position.y += particle.velocity.vy;
        particle.life--;
        activeCount++;
      }
    }

    if (activeCount === 0) {
      this.isActive = false;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;

    ctx.save();
    for (const particle of this.particles) {
      if (particle.life > 0) {
        const alpha = particle.life / particle.maxLife;
        ctx.strokeStyle = this.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
          particle.position.x,
          particle.position.y,
          2,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}


