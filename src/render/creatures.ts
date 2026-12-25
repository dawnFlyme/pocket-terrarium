import { getVariant, SPECIES_MAP } from '../data/species';
import type { Creature, VariantPalette } from '../state/types';

export function drawCreature(ctx: CanvasRenderingContext2D, creature: Creature): void {
  const spec = SPECIES_MAP[creature.speciesId];
  const palette = getVariant(creature.speciesId, creature.variantId);
  const stageScale =
    creature.stage === 'baby' ? 0.68 : creature.stage === 'adult' ? 0.9 : 1.08;
  const size = spec.baseSize * stageScale;

  ctx.save();
  ctx.translate(creature.x, creature.y);

  // 稀有/神话花色自带柔和星光晕
  if (palette.glow) {
    const aura = ctx.createRadialGradient(0, 0, 1, 0, 0, size * 1.45);
    aura.addColorStop(0, `${palette.glow}55`);
    aura.addColorStop(1, `${palette.glow}00`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // 朝向与轻微俯仰角
  const tilt = Math.max(-0.28, Math.min(0.28, creature.vy * 0.008));
  ctx.scale(creature.facing, 1);
  ctx.rotate(tilt);

  if (spec.category === 'fish') {
    drawFish(ctx, creature, size, palette);
  } else if (spec.category === 'shrimp') {
    drawShrimp(ctx, creature, size, palette);
  } else {
    drawSnail(ctx, creature, size, palette);
  }

  ctx.restore();
}

function drawFish(
  ctx: CanvasRenderingContext2D,
  creature: Creature,
  size: number,
  palette: VariantPalette
): void {
  const wag = Math.sin(creature.swimPhase) * (size * 0.24);
  const isFancyTail = creature.speciesId === 'guppy' || creature.speciesId === 'moon_betta';
  const tailLen = creature.speciesId === 'moon_betta' ? size * 1.15 : isFancyTail ? size * 0.95 : size * 0.58;
  const tailSpread = creature.speciesId === 'moon_betta' ? size * 0.72 : isFancyTail ? size * 0.56 : size * 0.34;

  // 飘逸半透明尾鳍
  const tailGrad = ctx.createLinearGradient(-size * 0.4, 0, -size * 0.5 - tailLen, wag);
  tailGrad.addColorStop(0, palette.secondary);
  tailGrad.addColorStop(1, palette.fin);
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(-size * 0.42, 0);
  ctx.quadraticCurveTo(
    -size * 0.55 - tailLen * 0.5,
    -tailSpread + wag * 0.5,
    -size * 0.45 - tailLen,
    -tailSpread * 0.8 + wag
  );
  ctx.quadraticCurveTo(
    -size * 0.45 - tailLen * 0.82,
    wag * 0.9,
    -size * 0.45 - tailLen,
    tailSpread * 0.8 + wag
  );
  ctx.quadraticCurveTo(
    -size * 0.55 - tailLen * 0.5,
    tailSpread + wag * 0.5,
    -size * 0.42,
    0
  );
  ctx.closePath();
  ctx.fill();

  // 背鳍与腹鳍
  ctx.fillStyle = palette.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.1, -size * 0.32);
  ctx.quadraticCurveTo(-size * 0.35, -size * (isFancyTail ? 0.8 : 0.6), -size * 0.52, -size * 0.16);
  ctx.closePath();
  ctx.fill();

  if (isFancyTail) {
    ctx.beginPath();
    ctx.moveTo(-size * 0.05, size * 0.28);
    ctx.quadraticCurveTo(-size * 0.32, size * 0.74, -size * 0.52, size * 0.16);
    ctx.closePath();
    ctx.fill();
  }

  // 圆润水彩渐变鱼身
  const bodyGrad = ctx.createLinearGradient(size * 0.65, -size * 0.25, -size * 0.55, size * 0.3);
  bodyGrad.addColorStop(0, palette.primary);
  bodyGrad.addColorStop(0.65, palette.primary);
  bodyGrad.addColorStop(1, palette.secondary);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.62, size * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  // 红绿灯鱼特征霓虹侧线 / 斑马鱼珠光纹
  if (creature.speciesId === 'neon_tetra') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(size * 0.38, -size * 0.04);
    ctx.lineTo(-size * 0.28, -size * 0.04);
    ctx.stroke();
  } else if (creature.speciesId === 'pearl_danio') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(size * 0.08, -size * 0.04, 1.4, 0, Math.PI * 2);
    ctx.arc(-size * 0.14, 0, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 鱼身顶部水彩高光
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(size * 0.08, -size * 0.14, size * 0.32, size * 0.1, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // 眼睛与反光点
  ctx.fillStyle = '#1b2833';
  ctx.beginPath();
  ctx.arc(size * 0.34, -size * 0.06, Math.max(1.5, size * 0.1), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(size * 0.37, -size * 0.09, Math.max(0.6, size * 0.04), 0, Math.PI * 2);
  ctx.fill();
}

function drawShrimp(
  ctx: CanvasRenderingContext2D,
  creature: Creature,
  size: number,
  palette: VariantPalette
): void {
  const wiggle = Math.sin(creature.swimPhase * 1.4) * 1.6;

  // 细长触须
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(size * 0.55, -size * 0.06);
  ctx.quadraticCurveTo(size * 1.05, -size * 0.45 + wiggle, size * 1.28, -size * 0.18 + wiggle);
  ctx.moveTo(size * 0.55, 0);
  ctx.quadraticCurveTo(size * 0.95, size * 0.2 - wiggle, size * 1.18, size * 0.12 - wiggle);
  ctx.stroke();

  // 虾尾扇
  ctx.fillStyle = palette.primary;
  ctx.beginPath();
  ctx.moveTo(-size * 0.52, size * 0.04);
  ctx.lineTo(-size * 0.85, -size * 0.16);
  ctx.lineTo(-size * 0.82, size * 0.22);
  ctx.closePath();
  ctx.fill();

  // 红白节段虾身
  const segments = [
    { x: size * 0.34, r: size * 0.28, color: palette.primary },
    { x: size * 0.08, r: size * 0.27, color: palette.secondary },
    { x: -size * 0.18, r: size * 0.24, color: palette.primary },
    { x: -size * 0.42, r: size * 0.19, color: palette.secondary },
  ];
  for (const seg of segments) {
    ctx.fillStyle = seg.color;
    ctx.beginPath();
    ctx.arc(seg.x, -Math.abs(seg.x) * 0.08, seg.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 小步足
  ctx.strokeStyle = palette.fin;
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const legX = size * (0.28 - i * 0.2);
    const step = Math.sin(creature.swimPhase * 2 + i) * 2;
    ctx.beginPath();
    ctx.moveTo(legX, size * 0.18);
    ctx.lineTo(legX + step, size * 0.42);
    ctx.stroke();
  }

  // 眼睛
  ctx.fillStyle = '#1b2833';
  ctx.beginPath();
  ctx.arc(size * 0.46, -size * 0.1, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawSnail(
  ctx: CanvasRenderingContext2D,
  creature: Creature,
  size: number,
  palette: VariantPalette
): void {
  const sway = Math.sin(creature.swimPhase * 0.8) * 1.2;

  // 柔和蜗牛身体
  ctx.fillStyle = palette.fin;
  ctx.beginPath();
  ctx.ellipse(size * 0.05, size * 0.28, size * 0.64, size * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  // 两根可爱小触角
  ctx.strokeStyle = palette.fin;
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(size * 0.48, size * 0.18);
  ctx.lineTo(size * 0.72, -size * 0.06 + sway);
  ctx.moveTo(size * 0.54, size * 0.22);
  ctx.lineTo(size * 0.78, size * 0.04 - sway);
  ctx.stroke();

  // 圆润螺旋壳
  const shellGrad = ctx.createRadialGradient(-size * 0.16, -size * 0.22, 1, -size * 0.08, -size * 0.08, size * 0.56);
  shellGrad.addColorStop(0, palette.primary);
  shellGrad.addColorStop(1, palette.secondary);
  ctx.fillStyle = shellGrad;
  ctx.beginPath();
  ctx.arc(-size * 0.08, -size * 0.06, size * 0.48, 0, Math.PI * 2);
  ctx.fill();

  // 螺旋纹路
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-size * 0.08, -size * 0.06, size * 0.25, 0.2, Math.PI * 1.65);
  ctx.stroke();
}
