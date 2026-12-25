import { getTimeTheme } from '../data/timeTheme';
import { STAGE_HEIGHT, STAGE_WIDTH, WATER_BOTTOM_Y, WATER_TOP_Y } from '../engine/bounds';
import type { TerrariumSimulation } from '../engine/simulation';
import {
  buildBottlePath,
  drawBottleForeground,
  drawBottleShadow,
  drawSunbeams,
  drawWaterSurface,
} from './bottle';
import { drawCreature } from './creatures';
import { drawActiveDecor, drawSandBed } from './plants';

export class TerrariumRenderer {
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;

  constructor(private canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('无法初始化 Canvas 2D 上下文');
    }
    this.ctx = context;
    this.resize();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = STAGE_WIDTH * this.dpr;
    this.canvas.height = STAGE_HEIGHT * this.dpr;
    this.canvas.style.width = `${STAGE_WIDTH}px`;
    this.canvas.style.height = `${STAGE_HEIGHT}px`;
  }

  render(sim: TerrariumSimulation, corkHover: boolean): void {
    const ctx = this.ctx;
    const theme = getTimeTheme();
    const shape = sim.store.bottle;
    const time = sim.elapsedTime;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

    // 1. 瓶底柔和阴影
    drawBottleShadow(ctx);

    // 2. 裁剪进玻璃瓶内部区域
    ctx.save();
    buildBottlePath(ctx, shape);
    ctx.clip();

    // 瓶内上方通透空气微光
    ctx.fillStyle = theme.glassTint;
    ctx.fillRect(0, 58, STAGE_WIDTH, WATER_TOP_Y - 54);

    // 三段水彩水体渐变
    const waterGrad = ctx.createLinearGradient(0, WATER_TOP_Y, 0, WATER_BOTTOM_Y + 20);
    waterGrad.addColorStop(0, theme.waterTop);
    waterGrad.addColorStop(0.5, theme.waterMid);
    waterGrad.addColorStop(1, theme.waterBottom);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, WATER_TOP_Y - 4, STAGE_WIDTH, STAGE_HEIGHT - WATER_TOP_Y + 8);

    // 斜射水下光柱
    drawSunbeams(ctx, theme.sunbeamColor, time);

    // 底砂与水草造景
    drawSandBed(ctx, theme);
    drawActiveDecor(ctx, shape, sim.store.activeDecor, time, theme.id === 'night');

    // 装饰小气泡
    for (const b of sim.particles.bubbles) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${b.alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 深夜萤火微粒
    if (theme.fireflyAlpha > 0.02) {
      for (const ff of sim.particles.fireflies) {
        const pulse = 0.45 + Math.sin(ff.phase * 2.2) * 0.55;
        const alpha = theme.fireflyAlpha * pulse;
        const g = ctx.createRadialGradient(ff.x, ff.y, 0.2, ff.x, ff.y, ff.r * 4.5);
        g.addColorStop(0, `rgba(176, 252, 240, ${alpha})`);
        g.addColorStop(1, 'rgba(176, 252, 240, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ff.x, ff.y, ff.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 生物层（按 y 排序，模拟轻微前后景深）
    const sortedCreatures = [...sim.store.creatures].sort((a, b) => a.y - b.y);
    for (const creature of sortedCreatures) {
      drawCreature(ctx, creature);
    }

    // 鱼食颗粒
    for (const food of sim.particles.foodPellets) {
      ctx.fillStyle = '#f2c17d';
      ctx.beginPath();
      ctx.arc(food.x, food.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3d4';
      ctx.beginPath();
      ctx.arc(food.x - 0.8, food.y - 0.8, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // 发光微光露珠（点击可收集）
    for (const orb of sim.particles.dewOrbs) {
      const pulse = 1 + Math.sin(orb.age * 4.5) * 0.12;
      const r = orb.radius * pulse;
      const halo = ctx.createRadialGradient(orb.x, orb.y, 1, orb.x, orb.y, r * 2.3);
      halo.addColorStop(0, 'rgba(255, 244, 178, 0.85)');
      halo.addColorStop(0.5, 'rgba(136, 245, 214, 0.36)');
      halo.addColorStop(1, 'rgba(136, 245, 214, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, r * 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 250, 214, 0.92)';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, r * 0.58, 0, Math.PI * 2);
      ctx.fill();
    }

    // 点击水波纹
    for (const r of sim.particles.ripples) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 进食/繁育小爱心
    for (const h of sim.particles.hearts) {
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.scale(h.scale, h.scale);
      ctx.globalAlpha = Math.max(0, h.alpha);
      ctx.fillStyle = h.color;
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.bezierCurveTo(-5, -2, -5, -7, 0, -4);
      ctx.bezierCurveTo(5, -7, 5, -2, 0, 3);
      ctx.fill();
      ctx.restore();
    }

    // 液面柔波
    drawWaterSurface(ctx, time);

    // 瓶壁半透明青苔斑块
    for (const patch of sim.algae) {
      const grad = ctx.createRadialGradient(
        patch.x,
        patch.y,
        2,
        patch.x,
        patch.y,
        patch.radius
      );
      grad.addColorStop(0, `rgba(110, 198, 124, ${patch.opacity})`);
      grad.addColorStop(0.65, `rgba(88, 174, 110, ${patch.opacity * 0.55})`);
      grad.addColorStop(1, 'rgba(88, 174, 110, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(patch.x, patch.y, patch.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 3. 前景玻璃高光轮廓与软木塞
    drawBottleForeground(ctx, shape, corkHover);

    ctx.restore();
  }
}
