import type { SpeciesConfig, SpeciesId, VariantPalette } from '../state/types';

export const SPECIES_LIST: SpeciesConfig[] = [
  {
    id: 'neon_tetra',
    name: '红绿灯鱼',
    category: 'fish',
    description: '像小小霓虹光带一样成群巡游的温柔小鱼。',
    cost: 25,
    baseSize: 13,
    speed: 34,
    depthMin: 0.2,
    depthMax: 0.72,
    dewRate: 2.2,
    variants: [
      { id: 'classic', name: '经典霓虹', rarity: 'common', primary: '#49d8ff', secondary: '#ff5d73', fin: 'rgba(180,245,255,0.6)' },
      { id: 'sakura', name: '樱花粉灯', rarity: 'rare', primary: '#ffb7d5', secondary: '#ff7aa2', fin: 'rgba(255,220,235,0.68)' },
      { id: 'stardust', name: '星尘幽蓝', rarity: 'rare', primary: '#6ca0ff', secondary: '#9d7bff', fin: 'rgba(198,215,255,0.72)', glow: '#8ab4ff' },
      { id: 'moonlight', name: '月光琉璃', rarity: 'mythic', primary: '#e9fbff', secondary: '#9bf6ff', fin: 'rgba(255,255,255,0.85)', glow: '#d8f8ff' },
    ],
  },
  {
    id: 'guppy',
    name: '礼服孔雀鱼',
    category: 'fish',
    description: '拖着水彩裙摆般的大尾鳍，游动时格外飘逸。',
    cost: 45,
    baseSize: 15,
    speed: 28,
    depthMin: 0.16,
    depthMax: 0.65,
    dewRate: 3.0,
    variants: [
      { id: 'sunset', name: '晚霞琥珀', rarity: 'common', primary: '#ff9d5c', secondary: '#ff5e78', fin: 'rgba(255,148,112,0.78)' },
      { id: 'mint', name: '薄荷青瓷', rarity: 'rare', primary: '#72e6c8', secondary: '#3ab8c4', fin: 'rgba(148,247,225,0.78)' },
      { id: 'lavender', name: '丁香薄雾', rarity: 'rare', primary: '#c59cff', secondary: '#8b74ff', fin: 'rgba(218,188,255,0.8)', glow: '#d8bfff' },
      { id: 'gilded', name: '鎏金锦纱', rarity: 'mythic', primary: '#ffe082', secondary: '#ffab40', fin: 'rgba(255,235,158,0.88)', glow: '#ffe599' },
    ],
  },
  {
    id: 'pearl_danio',
    name: '珍珠斑马鱼',
    category: 'fish',
    description: '活泼灵动，身上泛着细腻的珍珠光泽。',
    cost: 60,
    baseSize: 14,
    speed: 40,
    depthMin: 0.25,
    depthMax: 0.78,
    dewRate: 3.4,
    variants: [
      { id: 'pearl', name: '银霜珍珠', rarity: 'common', primary: '#b8e0f0', secondary: '#6ba8c9', fin: 'rgba(220,242,255,0.68)' },
      { id: 'coral', name: '珊瑚暖橘', rarity: 'rare', primary: '#ffad87', secondary: '#ff7b6b', fin: 'rgba(255,204,184,0.75)' },
      { id: 'jade', name: '翠竹清影', rarity: 'rare', primary: '#8be89f', secondary: '#45b87c', fin: 'rgba(186,252,202,0.75)' },
      { id: 'aurora', name: '极光幻彩', rarity: 'mythic', primary: '#95f9e3', secondary: '#c09bff', fin: 'rgba(224,255,250,0.85)', glow: '#a9ffef' },
    ],
  },
  {
    id: 'moon_betta',
    name: '月光半月斗鱼',
    category: 'fish',
    description: '优雅舒展的华丽长鳍，瓶中自带主角气场。',
    cost: 95,
    baseSize: 18,
    speed: 22,
    depthMin: 0.22,
    depthMax: 0.68,
    dewRate: 4.5,
    variants: [
      { id: 'cobalt', name: '深海鸢尾', rarity: 'common', primary: '#5c8cff', secondary: '#3452c7', fin: 'rgba(116,158,255,0.82)' },
      { id: 'camellia', name: '山茶绯红', rarity: 'rare', primary: '#ff6b8b', secondary: '#d93860', fin: 'rgba(255,140,168,0.82)' },
      { id: 'celadon', name: '天青汝窑', rarity: 'rare', primary: '#8fe3e8', secondary: '#57b8c9', fin: 'rgba(182,244,248,0.84)', glow: '#aef3f7' },
      { id: 'opal', name: '星月欧泊', rarity: 'mythic', primary: '#f5f0ff', secondary: '#b9a2ff', fin: 'rgba(255,244,255,0.9)', glow: '#ebd9ff' },
    ],
  },
  {
    id: 'crystal_shrimp',
    name: '红白水晶虾',
    category: 'shrimp',
    description: '在底砂与水草间轻快漫步的小精灵，偶尔弹跳。',
    cost: 35,
    baseSize: 10,
    speed: 18,
    depthMin: 0.78,
    depthMax: 0.94,
    dewRate: 2.5,
    variants: [
      { id: 'crimson', name: '经典红白', rarity: 'common', primary: '#ff595e', secondary: '#fff6f0', fin: 'rgba(255,255,255,0.7)' },
      { id: 'tangerine', name: '蜜橘水晶', rarity: 'rare', primary: '#ffa24b', secondary: '#fff5e4', fin: 'rgba(255,220,175,0.72)' },
      { id: 'sapphire', name: '蓝丝绒虾', rarity: 'rare', primary: '#4ea8de', secondary: '#caf0f8', fin: 'rgba(173,232,244,0.75)' },
      { id: 'snowball', name: '雪境冰晶', rarity: 'mythic', primary: '#eefaff', secondary: '#b8f2ff', fin: 'rgba(255,255,255,0.88)', glow: '#d6f8ff' },
    ],
  },
  {
    id: 'apple_snail',
    name: '黄金苹果螺',
    category: 'snail',
    description: '慢悠悠沿着瓶底漫步的圆滚滚小帮手，还会悄悄吃青苔。',
    cost: 30,
    baseSize: 11,
    speed: 9,
    depthMin: 0.86,
    depthMax: 0.95,
    dewRate: 2.0,
    variants: [
      { id: 'honey', name: '蜂蜜琥珀', rarity: 'common', primary: '#f4c261', secondary: '#d99838', fin: '#f7e3b5' },
      { id: 'ivory', name: '象牙奶白', rarity: 'rare', primary: '#f6f1e7', secondary: '#d8ccb8', fin: '#fffaf0' },
      { id: 'blossom', name: '桃夭粉螺', rarity: 'rare', primary: '#f7b2c4', secondary: '#d97a96', fin: '#ffe0e9' },
      { id: 'jadeite', name: '翡翠流萤', rarity: 'mythic', primary: '#80ed99', secondary: '#38a3a5', fin: '#c7f9cc', glow: '#9ef5b2' },
    ],
  },
];

export const SPECIES_MAP: Record<SpeciesId, SpeciesConfig> = Object.fromEntries(
  SPECIES_LIST.map((item) => [item.id, item])
) as Record<SpeciesId, SpeciesConfig>;

export function getVariant(speciesId: SpeciesId, variantId: string): VariantPalette {
  const spec = SPECIES_MAP[speciesId];
  return spec.variants.find((v) => v.id === variantId) ?? spec.variants[0];
}

export function getDiscoveryKey(speciesId: SpeciesId, variantId: string): string {
  return `${speciesId}:${variantId}`;
}

export const TOTAL_DISCOVERABLE_COUNT = SPECIES_LIST.reduce(
  (sum, s) => sum + s.variants.length,
  0
);
