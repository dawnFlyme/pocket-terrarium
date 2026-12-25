import type { BottleShapeId } from '../state/types';

export const STAGE_WIDTH = 320;
export const STAGE_HEIGHT = 360;
export const CENTER_X = STAGE_WIDTH / 2;

export const WATER_TOP_Y = 114;
export const WATER_BOTTOM_Y = 304;

export interface HorizontalSpan {
  minX: number;
  maxX: number;
}

/**
 * 计算给定瓶型和 y 坐标处的内部可游动水平区间 [minX, maxX]
 */
export function getWaterSpanAtY(bottle: BottleShapeId, y: number, padding = 16): HorizontalSpan {
  const clampedY = Math.max(WATER_TOP_Y, Math.min(WATER_BOTTOM_Y, y));
  let halfWidth = 86;

  if (bottle === 'round') {
    // 圆肚玻璃瓶中心 (160, 214), 水平半径 114, 垂直半径 104
    const cy = 214;
    const rx = 114;
    const ry = 104;
    const dy = (clampedY - cy) / ry;
    const inside = Math.max(0.08, 1 - dy * dy);
    halfWidth = rx * Math.sqrt(inside);
  } else if (bottle === 'flask') {
    // 实验三角烧瓶：上方收窄，底部宽阔圆角
    const t = (clampedY - WATER_TOP_Y) / (WATER_BOTTOM_Y - WATER_TOP_Y);
    if (t < 0.88) {
      halfWidth = 44 + (t / 0.88) * 76;
    } else {
      const k = (t - 0.88) / 0.12;
      halfWidth = 120 - k * 14;
    }
  } else {
    // 六角水晶缸：上收、中宽、下略收
    const t = (clampedY - WATER_TOP_Y) / (WATER_BOTTOM_Y - WATER_TOP_Y);
    if (t < 0.25) {
      halfWidth = 72 + (t / 0.25) * 42;
    } else if (t < 0.78) {
      halfWidth = 114;
    } else {
      halfWidth = 114 - ((t - 0.78) / 0.22) * 32;
    }
  }

  const effectiveHalf = Math.max(18, halfWidth - padding);
  return {
    minX: CENTER_X - effectiveHalf,
    maxX: CENTER_X + effectiveHalf,
  };
}

export function isPointInsideWater(bottle: BottleShapeId, x: number, y: number): boolean {
  if (y < WATER_TOP_Y - 4 || y > WATER_BOTTOM_Y + 6) return false;
  const span = getWaterSpanAtY(bottle, y, 6);
  return x >= span.minX && x <= span.maxX;
}
