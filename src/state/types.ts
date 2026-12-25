export type SpeciesId =
  | 'neon_tetra'
  | 'guppy'
  | 'moon_betta'
  | 'pearl_danio'
  | 'crystal_shrimp'
  | 'apple_snail';

export type CreatureCategory = 'fish' | 'shrimp' | 'snail';

export type VariantRarity = 'common' | 'rare' | 'mythic';

export type GrowthStage = 'baby' | 'adult' | 'mature';

export type BottleShapeId = 'round' | 'flask' | 'hexagon';

export type DecorCategory = 'plant' | 'hardscape' | 'ornament';

export type ToolMode = 'interact' | 'feed' | 'scrub';

export interface VariantPalette {
  id: string;
  name: string;
  rarity: VariantRarity;
  primary: string;
  secondary: string;
  fin: string;
  glow?: string;
}

export interface SpeciesConfig {
  id: SpeciesId;
  name: string;
  category: CreatureCategory;
  description: string;
  cost: number;
  baseSize: number;
  speed: number;
  depthMin: number; // 0 = 水面, 1 = 瓶底
  depthMax: number;
  dewRate: number; // 每分钟基础产微光
  variants: VariantPalette[];
}

export interface DecorConfig {
  id: string;
  name: string;
  category: DecorCategory;
  description: string;
  cost: number;
  dewBonus: number; // 每分钟额外微光加成
  slotX: number; // 0..1 在水体底部的水平位置
  colorPrimary: string;
  colorSecondary: string;
}

export interface BottleConfig {
  id: BottleShapeId;
  name: string;
  description: string;
  cost: number;
}

export interface Creature {
  uid: string;
  speciesId: SpeciesId;
  variantId: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number; // 1 向右, -1 向左
  swimPhase: number;
  growth: number; // 0..100 (>=40 adult, >=100 mature)
  stage: GrowthStage;
  hunger: number; // 0..100, 越大越饱
  breedCooldown: number; // 秒
  dewTimer: number; // 秒
  curiosityTimer: number; // 轻敲玻璃后的短暂好奇时间
  targetX?: number;
  targetY?: number;
}

export interface AlgaePatch {
  id: string;
  x: number;
  y: number;
  radius: number;
  opacity: number; // 0..1, 擦到 <= 0.08 视为清除
}

export interface SaveData {
  version: number;
  dew: number;
  bottle: BottleShapeId;
  ownedBottles: BottleShapeId[];
  ownedDecor: string[];
  activeDecor: string[];
  creatures: Array<{
    uid: string;
    speciesId: SpeciesId;
    variantId: string;
    growth: number;
    stage: GrowthStage;
    x: number;
    y: number;
  }>;
  discovered: string[]; // `${speciesId}:${variantId}`
  lastSavedAt: number;
}
