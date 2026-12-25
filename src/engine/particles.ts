import { getWaterSpanAtY, WATER_BOTTOM_Y, WATER_TOP_Y } from './bounds';
import type { BottleShapeId } from '../state/types';

export interface DewOrb {
  id: string;
  x: number;
  y: number;
  vy: number;
  radius: number;
  value: number;
  wobblePhase: number;
  age: number;
}

export interface FoodPellet {
  id: string;
  x: number;
  y: number;
  vy: number;
  swayPhase: number;
  age: number;
}

export interface BubbleParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  wobble: number;
  alpha: number;
}

export interface RippleParticle {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

export interface HeartParticle {
  x: number;
  y: number;
  vy: number;
  alpha: number;
  scale: number;
  color: string;
}

export interface FireflyParticle {
  x: number;
  y: number;
  phase: number;
  speed: number;
  r: number;
}

export class ParticleSystem {
  dewOrbs: DewOrb[] = [];
  foodPellets: FoodPellet[] = [];
  bubbles: BubbleParticle[] = [];
  ripples: RippleParticle[] = [];
  hearts: HeartParticle[] = [];
  fireflies: FireflyParticle[] = [];

  private bubbleTimer = 0;

  constructor() {
    for (let i = 0; i < 9; i++) {
      this.fireflies.push({
        x: 95 + Math.random() * 130,
        y: 135 + Math.random() * 145,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 0.9,
        r: 1.4 + Math.random() * 1.4,
      });
    }
  }

  spawnDewOrb(x: number, y: number, value: number): void {
    if (this.dewOrbs.length >= 16) return;
    this.dewOrbs.push({
      id: `d_${Math.random().toString(36).slice(2, 8)}`,
      x,
      y,
      vy: 10 + Math.random() * 7,
      radius: value >= 4 ? 7.5 : 6,
      value,
      wobblePhase: Math.random() * Math.PI * 2,
      age: 0,
    });
  }

  spawnFoodCluster(bottle: BottleShapeId, x: number, y: number, count = 4): void {
    const startY = Math.max(WATER_TOP_Y + 4, Math.min(WATER_TOP_Y + 45, y));
    const span = getWaterSpanAtY(bottle, startY, 22);
    for (let i = 0; i < count; i++) {
      if (this.foodPellets.length >= 18) break;
      const px = Math.max(span.minX, Math.min(span.maxX, x + (Math.random() - 0.5) * 34));
      this.foodPellets.push({
        id: `f_${Math.random().toString(36).slice(2, 8)}`,
        x: px,
        y: startY + Math.random() * 8,
        vy: 14 + Math.random() * 8,
        swayPhase: Math.random() * Math.PI * 2,
        age: 0,
      });
    }
  }

  spawnRipple(x: number, y: number): void {
    this.ripples.push({
      x,
      y,
      r: 3,
      maxR: 34,
      alpha: 0.72,
    });
  }

  spawnHeart(x: number, y: number, color = '#ff9cb5'): void {
    this.hearts.push({
      x,
      y,
      vy: 18,
      alpha: 1,
      scale: 0.9 + Math.random() * 0.25,
      color,
    });
  }

  collectDewAt(x: number, y: number, hitPadding = 12): number {
    let collected = 0;
    this.dewOrbs = this.dewOrbs.filter((orb) => {
      const dx = orb.x - x;
      const dy = orb.y - y;
      if (Math.hypot(dx, dy) <= orb.radius + hitPadding) {
        collected += orb.value;
        this.spawnRipple(orb.x, orb.y);
        return false;
      }
      return true;
    });
    return collected;
  }

  update(dt: number, bottle: BottleShapeId, onAutoAbsorbDew: (amount: number) => void): void {
    // 装饰气泡
    this.bubbleTimer -= dt;
    if (this.bubbleTimer <= 0 && this.bubbles.length < 18) {
      this.bubbleTimer = 0.45 + Math.random() * 0.8;
      const span = getWaterSpanAtY(bottle, WATER_BOTTOM_Y - 12, 26);
      this.bubbles.push({
        x: span.minX + Math.random() * (span.maxX - span.minX),
        y: WATER_BOTTOM_Y - 8,
        r: 1.2 + Math.random() * 2.4,
        vy: 18 + Math.random() * 18,
        wobble: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.35,
      });
    }

    this.bubbles = this.bubbles.filter((b) => {
      b.y -= b.vy * dt;
      b.wobble += dt * 3.2;
      b.x += Math.sin(b.wobble) * 5 * dt;
      return b.y > WATER_TOP_Y + 4;
    });

    // 露珠微光气泡
    this.dewOrbs = this.dewOrbs.filter((orb) => {
      orb.age += dt;
      orb.wobblePhase += dt * 2.4;
      orb.y -= orb.vy * dt;
      orb.x += Math.sin(orb.wobblePhase) * 7 * dt;
      const span = getWaterSpanAtY(bottle, orb.y, 18);
      orb.x = Math.max(span.minX, Math.min(span.maxX, orb.x));

      if (orb.y <= WATER_TOP_Y + 8) {
        // 漂到水面自动吸收 50%（至少 1 点）
        onAutoAbsorbDew(Math.max(1, Math.round(orb.value * 0.5)));
        return false;
      }
      return true;
    });

    // 鱼食缓慢下沉
    this.foodPellets = this.foodPellets.filter((f) => {
      f.age += dt;
      f.swayPhase += dt * 3;
      if (f.y < WATER_BOTTOM_Y - 6) {
        f.y += f.vy * dt;
        f.x += Math.sin(f.swayPhase) * 6 * dt;
        const span = getWaterSpanAtY(bottle, f.y, 16);
        f.x = Math.max(span.minX, Math.min(span.maxX, f.x));
      }
      return f.age < 24;
    });

    // 水波纹
    this.ripples = this.ripples.filter((r) => {
      r.r += 48 * dt;
      r.alpha = Math.max(0, 0.72 * (1 - r.r / r.maxR));
      return r.r < r.maxR;
    });

    // 小爱心
    this.hearts = this.hearts.filter((h) => {
      h.y -= h.vy * dt;
      h.alpha -= dt * 0.85;
      return h.alpha > 0.02;
    });

    // 深夜萤火微粒
    for (const ff of this.fireflies) {
      ff.phase += dt * ff.speed;
      ff.x += Math.cos(ff.phase * 0.9) * 4 * dt;
      ff.y += Math.sin(ff.phase * 1.1) * 3.5 * dt;
      const span = getWaterSpanAtY(bottle, ff.y, 24);
      if (ff.x < span.minX) ff.x = span.minX;
      if (ff.x > span.maxX) ff.x = span.maxX;
      if (ff.y < WATER_TOP_Y + 18) ff.y = WATER_TOP_Y + 18;
      if (ff.y > WATER_BOTTOM_Y - 22) ff.y = WATER_BOTTOM_Y - 22;
    }
  }
}
