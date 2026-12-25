import type { BottleConfig, BottleShapeId, DecorConfig } from '../state/types';

export const DECOR_LIST: DecorConfig[] = [
  {
    id: 'vallisneria',
    name: '柔波水兰',
    category: 'plant',
    description: '随水流轻摇的翠绿长叶，自带清新微光。',
    cost: 0,
    dewBonus: 0.8,
    slotX: 0.22,
    colorPrimary: '#52c48c',
    colorSecondary: '#2d8a63',
  },
  {
    id: 'rotala_red',
    name: '红宫廷草',
    category: 'plant',
    description: '叶尖泛着水彩绯红的细叶水草。',
    cost: 35,
    dewBonus: 1.5,
    slotX: 0.78,
    colorPrimary: '#e87a84',
    colorSecondary: '#b84b62',
  },
  {
    id: 'anubias_moss',
    name: '圆叶小榕',
    category: 'plant',
    description: '圆润敦实的深绿叶片，常有小虾停靠休息。',
    cost: 45,
    dewBonus: 1.8,
    slotX: 0.42,
    colorPrimary: '#3aa876',
    colorSecondary: '#216e50',
  },
  {
    id: 'river_pebbles',
    name: '溪流鹅卵石',
    category: 'hardscape',
    description: '温润光滑的淡灰与暖米色小石堆。',
    cost: 0,
    dewBonus: 0.4,
    slotX: 0.62,
    colorPrimary: '#a9b5be',
    colorSecondary: '#7e8d96',
  },
  {
    id: 'driftwood',
    name: '浅溪沉木',
    category: 'hardscape',
    description: '带着天然弧度的迷你沉木，营造森林溪谷感。',
    cost: 55,
    dewBonus: 2.0,
    slotX: 0.34,
    colorPrimary: '#8c6244',
    colorSecondary: '#5e3f2b',
  },
  {
    id: 'glow_mushroom',
    name: '微光琉璃菇',
    category: 'ornament',
    description: '夜晚会散发柔和荧光的透明小蘑菇。',
    cost: 80,
    dewBonus: 3.0,
    slotX: 0.68,
    colorPrimary: '#84f0e8',
    colorSecondary: '#4bb4c9',
  },
  {
    id: 'mini_boat',
    name: '沉睡小木舟',
    category: 'ornament',
    description: '安静搁浅在细沙上的微型童话小船。',
    cost: 110,
    dewBonus: 3.8,
    slotX: 0.52,
    colorPrimary: '#c68b59',
    colorSecondary: '#865439',
  },
];

export const DECOR_MAP: Record<string, DecorConfig> = Object.fromEntries(
  DECOR_LIST.map((item) => [item.id, item])
);

export const BOTTLE_LIST: BottleConfig[] = [
  {
    id: 'round',
    name: '圆肚软木瓶',
    description: '经典温润的圆弧玻璃瓶，光影柔和治愈。',
    cost: 0,
  },
  {
    id: 'flask',
    name: '实验三角烧瓶',
    description: '通透利落的锥形轮廓，底砂空间更宽敞。',
    cost: 75,
  },
  {
    id: 'hexagon',
    name: '六角水晶缸',
    description: '带有优雅棱面高光的微景观几何玻璃缸。',
    cost: 120,
  },
];

export const BOTTLE_MAP: Record<BottleShapeId, BottleConfig> = Object.fromEntries(
  BOTTLE_LIST.map((item) => [item.id, item])
) as Record<BottleShapeId, BottleConfig>;
