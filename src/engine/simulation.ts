import { DECOR_MAP } from '../data/decor';
import { getVariant, SPECIES_MAP } from '../data/species';
import {
  computeGrowthStage,
  createCreature,
  GameStore,
  MAX_CREATURES,
} from '../state/store';
import type { AlgaePatch, Creature, SpeciesId } from '../state/types';
import { getWaterSpanAtY, WATER_BOTTOM_Y, WATER_TOP_Y } from './bounds';
import { ParticleSystem } from './particles';

export interface SimulationCallbacks {
  onToast?: (message: string) => void;
}

export function rollOffspringVariant(
  speciesId: SpeciesId,
  rng: () => number = Math.random
): string {
  const variants = SPECIES_MAP[speciesId].variants;
  const roll = rng();
  // 10% 神话花色, 34% 稀有花色 (两种均分), 56% 普通花色
  if (roll < 0.1 && variants[3]) return variants[3].id;
  if (roll < 0.27 && variants[2]) return variants[2].id;
  if (roll < 0.44 && variants[1]) return variants[1].id;
  return variants[0].id;
}

export class TerrariumSimulation {
  readonly store: GameStore;
  readonly particles: ParticleSystem;
  algae: AlgaePatch[] = [];
  elapsedTime = 0;

  private algaeSpawnTimer = 35;
  private plantDewTimer = 7;
  private saveTimer = 0;
  private callbacks: SimulationCallbacks;

  constructor(store: GameStore, callbacks: SimulationCallbacks = {}) {
    this.store = store;
    this.particles = new ParticleSystem();
    this.callbacks = callbacks;

    // 初始放两片淡淡的小青苔，方便初次打开就能体验擦苔乐趣
    this.spawnAlgaePatch();
    this.spawnAlgaePatch();
  }

  spawnAlgaePatch(): void {
    if (this.algae.length >= 7) return;
    const y = WATER_TOP_Y + 34 + Math.random() * (WATER_BOTTOM_Y - WATER_TOP_Y - 72);
    const span = getWaterSpanAtY(this.store.bottle, y, 24);
    const x = span.minX + Math.random() * (span.maxX - span.minX);
    this.algae.push({
      id: `a_${Math.random().toString(36).slice(2, 8)}`,
      x,
      y,
      radius: 16 + Math.random() * 14,
      opacity: 0.34 + Math.random() * 0.24,
    });
  }

  scrubAlgaeAt(x: number, y: number, brushRadius = 22): number {
    let reward = 0;
    this.algae = this.algae.filter((patch) => {
      const dist = Math.hypot(patch.x - x, patch.y - y);
      if (dist <= patch.radius + brushRadius) {
        patch.opacity -= 0.18;
        if (patch.opacity <= 0.08) {
          reward += 6;
          this.particles.spawnDewOrb(patch.x, patch.y, 4);
          this.particles.spawnRipple(patch.x, patch.y);
          return false;
        }
      }
      return true;
    });
    if (reward > 0) {
      this.store.addDew(reward);
    }
    return reward;
  }

  tapGlass(x: number, y: number): void {
    this.particles.spawnRipple(x, y);
    for (const c of this.store.creatures) {
      const dist = Math.hypot(c.x - x, c.y - y);
      if (dist < 110) {
        c.curiosityTimer = 2.6;
        c.targetX = x + (Math.random() - 0.5) * 28;
        c.targetY = y + (Math.random() - 0.5) * 24;
      }
    }
  }

  feedAt(x: number, y: number): void {
    this.particles.spawnFoodCluster(this.store.bottle, x, y, 4);
    this.particles.spawnRipple(x, Math.max(WATER_TOP_Y + 6, y));
  }

  update(dt: number): void {
    const safeDt = Math.min(dt, 0.1);
    this.elapsedTime += safeDt;

    // 1. 更新粒子
    this.particles.update(safeDt, this.store.bottle, (autoDew) => {
      this.store.addDew(autoDew);
    });

    // 2. 造景水草产露珠
    this.plantDewTimer -= safeDt;
    if (this.plantDewTimer <= 0) {
      this.plantDewTimer = 8 + Math.random() * 6;
      const bonus = this.store.activeDecor.reduce(
        (sum, id) => sum + (DECOR_MAP[id]?.dewBonus ?? 0),
        0
      );
      if (bonus > 0) {
        const y = WATER_BOTTOM_Y - 30 - Math.random() * 45;
        const span = getWaterSpanAtY(this.store.bottle, y, 28);
        const x = span.minX + Math.random() * (span.maxX - span.minX);
        this.particles.spawnDewOrb(x, y, Math.max(1, Math.round(bonus)));
      }
    }

    // 3. 青苔缓慢滋生
    this.algaeSpawnTimer -= safeDt;
    if (this.algaeSpawnTimer <= 0) {
      this.algaeSpawnTimer = 75 + Math.random() * 45;
      this.spawnAlgaePatch();
    }

    // 4. 更新生物游动、进食、成长与产出
    for (const creature of this.store.creatures) {
      this.updateCreature(creature, safeDt);
    }

    // 5. 成熟同种生物繁育检测
    this.tryBreeding(safeDt);

    // 6. 定期自动保存
    this.saveTimer += safeDt;
    if (this.saveTimer >= 15) {
      this.saveTimer = 0;
      this.store.save();
    }
  }

  private updateCreature(c: Creature, dt: number): void {
    const spec = SPECIES_MAP[c.speciesId];
    c.swimPhase += dt * (spec.category === 'fish' ? 6.5 : 3.2);
    c.hunger = Math.max(15, c.hunger - dt * 0.4);
    c.curiosityTimer = Math.max(0, c.curiosityTimer - dt);

    // 温和自然成长
    if (c.growth < 100) {
      c.growth = Math.min(100, c.growth + dt * 0.45);
      c.stage = computeGrowthStage(c.growth);
    }

    // 产微光
    c.dewTimer -= dt;
    if (c.dewTimer <= 0) {
      c.dewTimer = 14 + Math.random() * 10;
      const amount = Math.max(1, Math.round(spec.dewRate));
      this.particles.spawnDewOrb(c.x, c.y - 6, amount);
    }

    const depthRange = WATER_BOTTOM_Y - WATER_TOP_Y;
    const minY = WATER_TOP_Y + spec.depthMin * depthRange;
    const maxY = WATER_TOP_Y + spec.depthMax * depthRange;

    // 寻路目标：优先找鱼食
    let targetX: number | undefined;
    let targetY: number | undefined;
    let chasingFoodId: string | undefined;

    if (this.particles.foodPellets.length > 0 && spec.category !== 'snail') {
      let bestDist = 145;
      for (const food of this.particles.foodPellets) {
        const d = Math.hypot(food.x - c.x, food.y - c.y);
        if (d < bestDist) {
          bestDist = d;
          targetX = food.x;
          targetY = food.y;
          chasingFoodId = food.id;
        }
      }
    }

    if (!chasingFoodId && c.curiosityTimer > 0 && c.targetX !== undefined && c.targetY !== undefined) {
      targetX = c.targetX;
      targetY = Math.max(minY, Math.min(maxY, c.targetY));
    }

    if (targetX !== undefined && targetY !== undefined) {
      const dx = targetX - c.x;
      const dy = targetY - c.y;
      const dist = Math.hypot(dx, dy) || 1;
      const desiredSpeed = chasingFoodId ? spec.speed * 1.45 : spec.speed * 1.1;
      c.vx += ((dx / dist) * desiredSpeed - c.vx) * Math.min(1, dt * 4.2);
      c.vy += ((dy / dist) * desiredSpeed - c.vy) * Math.min(1, dt * 4.2);

      // 吃到鱼食
      if (chasingFoodId && dist < 11) {
        this.particles.foodPellets = this.particles.foodPellets.filter((f) => f.id !== chasingFoodId);
        c.hunger = 100;
        c.growth = Math.min(100, c.growth + 14);
        c.stage = computeGrowthStage(c.growth);
        this.particles.spawnHeart(c.x, c.y - 10);
        this.store.addDew(2);
      }
    } else if (spec.category === 'snail') {
      // 蜗牛缓慢底砂爬行，偶尔换方向，并自动清理附近青苔
      if (Math.abs(c.vx) < 2) c.vx = c.facing * spec.speed;
      if (Math.random() < dt * 0.18) c.vx = -c.vx;
      c.vy = (maxY - 4 - c.y) * 2;
      for (const patch of this.algae) {
        if (Math.hypot(patch.x - c.x, patch.y - c.y) < patch.radius + 14) {
          patch.opacity -= dt * 0.08;
        }
      }
      this.algae = this.algae.filter((p) => p.opacity > 0.08);
    } else if (spec.category === 'shrimp') {
      // 水晶虾底砂慢走 + 偶尔小跳
      c.vx += (Math.random() - 0.5) * 18 * dt;
      c.vx = Math.max(-spec.speed, Math.min(spec.speed, c.vx));
      if (Math.random() < dt * 0.25 && c.y > maxY - 12) {
        c.vy = -26;
      } else {
        c.vy += 32 * dt; // 轻重力落回底砂
      }
    } else {
      // 鱼类自然巡游
      c.vx += (Math.random() - 0.5) * 26 * dt;
      c.vy += (Math.random() - 0.5) * 18 * dt;
      const speedNow = Math.hypot(c.vx, c.vy);
      if (speedNow > spec.speed) {
        c.vx = (c.vx / speedNow) * spec.speed;
        c.vy = (c.vy / speedNow) * spec.speed;
      } else if (speedNow < spec.speed * 0.35) {
        c.vx += c.facing * spec.speed * 0.4 * dt;
      }
    }

    // 积分位置
    c.x += c.vx * dt;
    c.y += c.vy * dt;

    // 垂直边界柔顺约束
    if (c.y < minY) {
      c.y = minY;
      c.vy = Math.abs(c.vy) * 0.5 + 3;
    } else if (c.y > maxY) {
      c.y = maxY;
      c.vy = -Math.abs(c.vy) * 0.4;
    }

    // 水平瓶壁轮廓柔顺转向
    const span = getWaterSpanAtY(this.store.bottle, c.y, 18);
    if (c.x < span.minX) {
      c.x = span.minX;
      c.vx = Math.abs(c.vx) * 0.8 + 6;
    } else if (c.x > span.maxX) {
      c.x = span.maxX;
      c.vx = -Math.abs(c.vx) * 0.8 - 6;
    }

    if (Math.abs(c.vx) > 2.5) {
      c.facing = c.vx >= 0 ? 1 : -1;
    }
  }

  tryBreeding(dt: number, rng: () => number = Math.random): Creature | null {
    if (this.store.creatures.length >= MAX_CREATURES) return null;

    const matureBySpecies = new Map<SpeciesId, Creature[]>();
    for (const c of this.store.creatures) {
      if (c.breedCooldown > 0) {
        c.breedCooldown = Math.max(0, c.breedCooldown - dt);
      }
      if (c.stage === 'mature' && c.breedCooldown <= 0) {
        const list = matureBySpecies.get(c.speciesId) ?? [];
        list.push(c);
        matureBySpecies.set(c.speciesId, list);
      }
    }

    for (const [speciesId, list] of matureBySpecies.entries()) {
      if (list.length >= 2 && rng() < dt * 0.08) {
        const [parentA, parentB] = list;
        parentA.breedCooldown = 90;
        parentB.breedCooldown = 90;
        const variantId = rollOffspringVariant(speciesId, rng);
        const baby = createCreature(speciesId, variantId, {
          growth: 0,
          x: (parentA.x + parentB.x) / 2,
          y: (parentA.y + parentB.y) / 2,
        });
        this.store.creatures.push(baby);
        const isNew = this.store.recordDiscovery(speciesId, variantId);
        this.particles.spawnHeart(baby.x, baby.y - 8, '#ffd479');
        this.store.save();

        const spec = SPECIES_MAP[speciesId];
        const variant = getVariant(speciesId, variantId);
        if (isNew) {
          this.callbacks.onToast?.(`✨ 发现新花色：${spec.name} · ${variant.name}！`);
        } else {
          this.callbacks.onToast?.(`🫧 新的 ${spec.name} 宝宝诞生了`);
        }
        return baby;
      }
    }
    return null;
  }
}
