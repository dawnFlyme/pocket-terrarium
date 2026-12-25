import { CENTER_X, WATER_BOTTOM_Y, WATER_TOP_Y } from '../engine/bounds';
import type { BottleShapeId } from '../state/types';

export function buildBottlePath(ctx: CanvasRenderingContext2D, shape: BottleShapeId): void {
  ctx.beginPath();
  if (shape === 'round') {
    // 瓶颈到圆肚玻璃瓶
    ctx.moveTo(CENTER_X - 38, 66);
    ctx.lineTo(CENTER_X - 38, 92);
    ctx.bezierCurveTo(CENTER_X - 38, 108, CENTER_X - 116, 126, CENTER_X - 116, 214);
    ctx.bezierCurveTo(CENTER_X - 116, 294, CENTER_X - 66, 320, CENTER_X, 320);
    ctx.bezierCurveTo(CENTER_X + 66, 320, CENTER_X + 116, 294, CENTER_X + 116, 214);
    ctx.bezierCurveTo(CENTER_X + 116, 126, CENTER_X + 38, 108, CENTER_X + 38, 92);
    ctx.lineTo(CENTER_X + 38, 66);
    ctx.closePath();
  } else if (shape === 'flask') {
    // 实验三角烧瓶
    ctx.moveTo(CENTER_X - 34, 66);
    ctx.lineTo(CENTER_X - 34, 102);
    ctx.lineTo(CENTER_X - 118, 286);
    ctx.quadraticCurveTo(CENTER_X - 126, 318, CENTER_X - 88, 320);
    ctx.lineTo(CENTER_X + 88, 320);
    ctx.quadraticCurveTo(CENTER_X + 126, 318, CENTER_X + 118, 286);
    ctx.lineTo(CENTER_X + 34, 102);
    ctx.lineTo(CENTER_X + 34, 66);
    ctx.closePath();
  } else {
    // 六角水晶缸
    ctx.moveTo(CENTER_X - 44, 68);
    ctx.lineTo(CENTER_X - 44, 96);
    ctx.lineTo(CENTER_X - 114, 152);
    ctx.lineTo(CENTER_X - 114, 266);
    ctx.lineTo(CENTER_X - 72, 320);
    ctx.lineTo(CENTER_X + 72, 320);
    ctx.lineTo(CENTER_X + 114, 266);
    ctx.lineTo(CENTER_X + 114, 152);
    ctx.lineTo(CENTER_X + 44, 96);
    ctx.lineTo(CENTER_X + 44, 68);
    ctx.closePath();
  }
}

export function isPointOnCork(x: number, y: number): boolean {
  return x >= CENTER_X - 46 && x <= CENTER_X + 46 && y >= 28 && y <= 78;
}

export function drawBottleShadow(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  const grad = ctx.createRadialGradient(CENTER_X, 326, 12, CENTER_X, 326, 105);
  grad.addColorStop(0, 'rgba(6, 18, 28, 0.36)');
  grad.addColorStop(0.65, 'rgba(6, 18, 28, 0.14)');
  grad.addColorStop(1, 'rgba(6, 18, 28, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(CENTER_X, 326, 104, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWaterSurface(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save();
  // 后层柔和波面
  ctx.beginPath();
  ctx.moveTo(20, WATER_TOP_Y);
  for (let x = 20; x <= 300; x += 12) {
    const wave = Math.sin(x * 0.045 + time * 1.9) * 2.4 + Math.cos(x * 0.025 - time * 1.2) * 1.2;
    ctx.lineTo(x, WATER_TOP_Y + wave);
  }
  ctx.lineTo(300, WATER_TOP_Y - 12);
  ctx.lineTo(20, WATER_TOP_Y - 12);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fill();

  // 液面反光细线
  ctx.beginPath();
  for (let x = 28; x <= 292; x += 10) {
    const wave = Math.sin(x * 0.05 + time * 2.1) * 2.1;
    if (x === 28) ctx.moveTo(x, WATER_TOP_Y + wave);
    else ctx.lineTo(x, WATER_TOP_Y + wave);
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

export function drawSunbeams(ctx: CanvasRenderingContext2D, color: string, time: number): void {
  ctx.save();
  const sway = Math.sin(time * 0.5) * 6;
  const grad = ctx.createLinearGradient(CENTER_X - 40, WATER_TOP_Y, CENTER_X + 35, WATER_BOTTOM_Y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(CENTER_X - 45 + sway, WATER_TOP_Y - 4);
  ctx.lineTo(CENTER_X - 10 + sway, WATER_TOP_Y - 4);
  ctx.lineTo(CENTER_X + 34 + sway * 0.6, WATER_BOTTOM_Y);
  ctx.lineTo(CENTER_X - 24 + sway * 0.6, WATER_BOTTOM_Y);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(CENTER_X + 6 - sway * 0.5, WATER_TOP_Y - 4);
  ctx.lineTo(CENTER_X + 30 - sway * 0.5, WATER_TOP_Y - 4);
  ctx.lineTo(CENTER_X + 74, WATER_BOTTOM_Y);
  ctx.lineTo(CENTER_X + 42, WATER_BOTTOM_Y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawBottleForeground(
  ctx: CanvasRenderingContext2D,
  shape: BottleShapeId,
  corkHover: boolean
): void {
  ctx.save();

  // 玻璃外轮廓与柔光边缘
  buildBottlePath(ctx, shape);
  ctx.strokeStyle = 'rgba(235, 250, 255, 0.62)';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // 内侧微弱双层厚度线
  ctx.save();
  buildBottlePath(ctx, shape);
  ctx.clip();

  // 左侧经典玻璃弧形高光
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (shape === 'round') {
    ctx.moveTo(64, 152);
    ctx.quadraticCurveTo(48, 212, 68, 272);
  } else if (shape === 'flask') {
    ctx.moveTo(116, 128);
    ctx.lineTo(62, 268);
  } else {
    ctx.moveTo(60, 162);
    ctx.lineTo(60, 254);
  }
  ctx.stroke();

  // 右侧细腻边缘反光
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (shape === 'round') {
    ctx.moveTo(254, 164);
    ctx.quadraticCurveTo(268, 216, 250, 266);
  } else if (shape === 'flask') {
    ctx.moveTo(206, 134);
    ctx.lineTo(256, 266);
  } else {
    ctx.moveTo(260, 164);
    ctx.lineTo(260, 252);
  }
  ctx.stroke();
  ctx.restore();

  // 瓶口玻璃卷边
  const neckW = shape === 'hexagon' ? 48 : shape === 'flask' ? 38 : 42;
  ctx.fillStyle = 'rgba(235, 250, 255, 0.45)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(CENTER_X - neckW, 62, neckW * 2, 10, 5);
  ctx.fill();
  ctx.stroke();

  // 软木塞瓶盖（按住可拖动窗口）
  const corkTopW = neckW - 6;
  const corkBotW = neckW - 10;
  const corkGrad = ctx.createLinearGradient(CENTER_X - corkTopW, 38, CENTER_X + corkTopW, 66);
  corkGrad.addColorStop(0, corkHover ? '#dfb17e' : '#d2a26f');
  corkGrad.addColorStop(0.55, corkHover ? '#c7925e' : '#b88452');
  corkGrad.addColorStop(1, '#92643b');

  ctx.fillStyle = corkGrad;
  ctx.beginPath();
  ctx.moveTo(CENTER_X - corkTopW, 40);
  ctx.quadraticCurveTo(CENTER_X, 34, CENTER_X + corkTopW, 40);
  ctx.lineTo(CENTER_X + corkBotW, 65);
  ctx.lineTo(CENTER_X - corkBotW, 65);
  ctx.closePath();
  ctx.fill();

  // 软木塞轻纹理点
  ctx.fillStyle = 'rgba(84, 52, 26, 0.28)';
  const dots = [
    [-16, 48, 2.2],
    [-4, 54, 1.8],
    [11, 46, 2.4],
    [18, 56, 1.6],
    [-10, 59, 1.5],
  ];
  for (const [dx, y, r] of dots) {
    ctx.beginPath();
    ctx.arc(CENTER_X + dx, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 软木塞顶面高光
  ctx.strokeStyle = corkHover ? 'rgba(255, 248, 228, 0.85)' : 'rgba(255, 240, 214, 0.45)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(CENTER_X - corkTopW + 5, 41);
  ctx.quadraticCurveTo(CENTER_X, 37, CENTER_X + corkTopW - 5, 41);
  ctx.stroke();

  ctx.restore();
}
