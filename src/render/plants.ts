import type { TimeTheme } from '../data/timeTheme';
import { getWaterSpanAtY, WATER_BOTTOM_Y } from '../engine/bounds';
import type { BottleShapeId } from '../state/types';

export function drawSandBed(
  ctx: CanvasRenderingContext2D,
  theme: TimeTheme
): void {
  ctx.save();
  const sandGrad = ctx.createLinearGradient(0, WATER_BOTTOM_Y - 14, 0, 326);
  sandGrad.addColorStop(0, theme.sandTop);
  sandGrad.addColorStop(1, theme.sandBottom);

  ctx.fillStyle = sandGrad;
  ctx.beginPath();
  ctx.moveTo(20, WATER_BOTTOM_Y - 4);
  ctx.bezierCurveTo(95, WATER_BOTTOM_Y - 16, 215, WATER_BOTTOM_Y + 4, 300, WATER_BOTTOM_Y - 8);
  ctx.lineTo(300, 330);
  ctx.lineTo(20, 330);
  ctx.closePath();
  ctx.fill();

  // 细砂柔光颗粒
  ctx.fillStyle = 'rgba(255, 252, 242, 0.28)';
  for (let i = 0; i < 22; i++) {
    const x = 58 + ((i * 37) % 204);
    const y = WATER_BOTTOM_Y - 2 + ((i * 19) % 18);
    ctx.beginPath();
    ctx.arc(x, y, 1.1 + (i % 2) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawActiveDecor(
  ctx: CanvasRenderingContext2D,
  bottle: BottleShapeId,
  activeDecor: string[],
  time: number,
  isNight: boolean
): void {
  const span = getWaterSpanAtY(bottle, WATER_BOTTOM_Y - 6, 20);
  const width = span.maxX - span.minX;
  const xAt = (ratio: number) => span.minX + width * ratio;
  const baseY = WATER_BOTTOM_Y - 2;

  for (const id of activeDecor) {
    if (id === 'vallisneria') {
      drawVallisneria(ctx, xAt(0.22), baseY, time);
    } else if (id === 'rotala_red') {
      drawRotalaRed(ctx, xAt(0.8), baseY, time);
    } else if (id === 'anubias_moss') {
      drawAnubias(ctx, xAt(0.4), baseY, time);
    } else if (id === 'river_pebbles') {
      drawPebbles(ctx, xAt(0.62), baseY + 2);
    } else if (id === 'driftwood') {
      drawDriftwood(ctx, xAt(0.34), baseY + 1);
    } else if (id === 'glow_mushroom') {
      drawGlowMushroom(ctx, xAt(0.7), baseY + 1, time, isNight);
    } else if (id === 'mini_boat') {
      drawMiniBoat(ctx, xAt(0.52), baseY + 2);
    }
  }
}

function drawVallisneria(ctx: CanvasRenderingContext2D, x: number, baseY: number, time: number): void {
  const blades = [
    { dx: -10, h: 74, w: 6, phase: 0 },
    { dx: -3, h: 96, w: 7, phase: 0.9 },
    { dx: 5, h: 82, w: 6, phase: 1.7 },
    { dx: 12, h: 64, w: 5, phase: 2.4 },
  ];
  ctx.save();
  for (const b of blades) {
    const sway = Math.sin(time * 1.4 + b.phase) * 9;
    const tipX = x + b.dx + sway;
    const tipY = baseY - b.h;
    const grad = ctx.createLinearGradient(x + b.dx, baseY, tipX, tipY);
    grad.addColorStop(0, 'rgba(34, 128, 92, 0.85)');
    grad.addColorStop(1, 'rgba(116, 224, 166, 0.88)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x + b.dx - b.w * 0.5, baseY);
    ctx.quadraticCurveTo(x + b.dx - b.w + sway * 0.45, baseY - b.h * 0.55, tipX, tipY);
    ctx.quadraticCurveTo(x + b.dx + b.w * 0.8 + sway * 0.45, baseY - b.h * 0.5, x + b.dx + b.w * 0.5, baseY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawRotalaRed(ctx: CanvasRenderingContext2D, x: number, baseY: number, time: number): void {
  const stems = [
    { dx: -8, h: 72, phase: 0.3 },
    { dx: 2, h: 88, phase: 1.1 },
    { dx: 10, h: 62, phase: 2.0 },
  ];
  ctx.save();
  for (const s of stems) {
    const sway = Math.sin(time * 1.6 + s.phase) * 8;
    ctx.strokeStyle = 'rgba(182, 82, 102, 0.82)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + s.dx, baseY);
    ctx.quadraticCurveTo(x + s.dx + sway * 0.5, baseY - s.h * 0.5, x + s.dx + sway, baseY - s.h);
    ctx.stroke();

    const pairs = 6;
    for (let i = 1; i <= pairs; i++) {
      const t = i / pairs;
      const px = x + s.dx + sway * t * t;
      const py = baseY - s.h * t;
      ctx.fillStyle = t > 0.55 ? 'rgba(246, 134, 148, 0.85)' : 'rgba(210, 102, 120, 0.78)';
      ctx.beginPath();
      ctx.ellipse(px - 5, py, 5.2, 2.5, -0.45, 0, Math.PI * 2);
      ctx.ellipse(px + 5, py, 5.2, 2.5, 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawAnubias(ctx: CanvasRenderingContext2D, x: number, baseY: number, time: number): void {
  const leaves = [
    { angle: -0.7, len: 28, rx: 10, ry: 7 },
    { angle: -0.22, len: 38, rx: 12, ry: 8 },
    { angle: 0.32, len: 34, rx: 11, ry: 7.5 },
    { angle: 0.78, len: 25, rx: 9, ry: 6.5 },
  ];
  ctx.save();
  for (let i = 0; i < leaves.length; i++) {
    const l = leaves[i];
    const sway = Math.sin(time * 1.1 + i) * 0.06;
    const ang = -Math.PI / 2 + l.angle + sway;
    const lx = x + Math.cos(ang) * l.len;
    const ly = baseY + Math.sin(ang) * l.len;

    ctx.strokeStyle = 'rgba(28, 104, 74, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(lx, ly);
    ctx.stroke();

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang + Math.PI / 2);
    const grad = ctx.createRadialGradient(-2, -2, 1, 0, 0, l.rx);
    grad.addColorStop(0, '#6ce0a8');
    grad.addColorStop(1, '#257d5b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, l.rx, l.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawPebbles(ctx: CanvasRenderingContext2D, x: number, baseY: number): void {
  const stones = [
    { dx: -14, dy: 0, rx: 13, ry: 8, c1: '#c6cfd6', c2: '#8998a3' },
    { dx: 4, dy: 2, rx: 15, ry: 9, c1: '#d8cfc2', c2: '#9f9487' },
    { dx: -3, dy: -6, rx: 9, ry: 6, c1: '#b8c7ce', c2: '#7a8b94' },
  ];
  ctx.save();
  for (const s of stones) {
    const grad = ctx.createRadialGradient(x + s.dx - 3, baseY + s.dy - 3, 1, x + s.dx, baseY + s.dy, s.rx);
    grad.addColorStop(0, s.c1);
    grad.addColorStop(1, s.c2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x + s.dx, baseY + s.dy, s.rx, s.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDriftwood(ctx: CanvasRenderingContext2D, x: number, baseY: number): void {
  ctx.save();
  ctx.strokeStyle = '#7c553b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 24, baseY + 2);
  ctx.quadraticCurveTo(x - 4, baseY - 26, x + 24, baseY - 34);
  ctx.stroke();

  ctx.strokeStyle = '#996d4e';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(x - 2, baseY - 16);
  ctx.quadraticCurveTo(x + 6, baseY - 32, x - 6, baseY - 46);
  ctx.stroke();

  // 沉木上的点点青苔
  ctx.fillStyle = 'rgba(116, 214, 146, 0.78)';
  ctx.beginPath();
  ctx.arc(x - 6, baseY - 15, 4.5, 0, Math.PI * 2);
  ctx.arc(x + 4, baseY - 24, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGlowMushroom(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  time: number,
  isNight: boolean
): void {
  const pulse = 0.75 + Math.sin(time * 2.3) * 0.25;
  const mushrooms = [
    { dx: -6, h: 24, r: 10 },
    { dx: 8, h: 17, r: 7 },
  ];
  ctx.save();
  for (const m of mushrooms) {
    const capX = x + m.dx;
    const capY = baseY - m.h;

    // 柔光晕
    const glowR = m.r * (isNight ? 3.2 : 2.0);
    const glow = ctx.createRadialGradient(capX, capY, 1, capX, capY, glowR);
    glow.addColorStop(0, `rgba(136, 248, 240, ${(isNight ? 0.45 : 0.22) * pulse})`);
    glow.addColorStop(1, 'rgba(136, 248, 240, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(capX, capY, glowR, 0, Math.PI * 2);
    ctx.fill();

    // 菌柄
    ctx.strokeStyle = 'rgba(220, 250, 248, 0.85)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(capX, baseY);
    ctx.quadraticCurveTo(capX - 2, baseY - m.h * 0.5, capX, capY + 2);
    ctx.stroke();

    // 伞盖
    const capGrad = ctx.createRadialGradient(capX - 2, capY - 3, 1, capX, capY, m.r);
    capGrad.addColorStop(0, '#d8fffb');
    capGrad.addColorStop(1, '#58cbd8');
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.arc(capX, capY + 2, m.r, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawMiniBoat(ctx: CanvasRenderingContext2D, x: number, baseY: number): void {
  ctx.save();
  ctx.translate(x, baseY - 4);
  ctx.rotate(-0.08);

  // 船身
  const grad = ctx.createLinearGradient(0, -10, 0, 8);
  grad.addColorStop(0, '#d99e6c');
  grad.addColorStop(1, '#8c5a38');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.lineTo(24, -4);
  ctx.quadraticCurveTo(18, 9, 0, 9);
  ctx.quadraticCurveTo(-18, 9, -24, -4);
  ctx.closePath();
  ctx.fill();

  // 船舱横木
  ctx.strokeStyle = 'rgba(255, 232, 206, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-20, -3);
  ctx.lineTo(20, -3);
  ctx.stroke();

  // 小桅杆
  ctx.strokeStyle = '#9c6c49';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, -4);
  ctx.lineTo(-4, -22);
  ctx.stroke();

  ctx.restore();
}
