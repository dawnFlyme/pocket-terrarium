import { BOTTLE_MAP, DECOR_MAP } from '../data/decor';
import { getDiscoveryKey, SPECIES_MAP } from '../data/species';
import type {
  BottleShapeId,
  Creature,
  GrowthStage,
  SaveData,
  SpeciesId,
} from './types';

export const SAVE_STORAGE_KEY = 'pocket-terrarium:save:v1';
export const SAVE_VERSION = 1;
export const MAX_CREATURES = 12;
export const MAX_OFFLINE_SECONDS = 24 * 60 * 60;

export function computeGrowthStage(growth: number): GrowthStage {
  if (growth >= 100) return 'mature';
  if (growth >= 40) return 'adult';
  return 'baby';
}

export function createCreature(
  speciesId: SpeciesId,
  variantId?: string,
  overrides?: Partial<Creature>
): Creature {
  const spec = SPECIES_MAP[speciesId];
  const resolvedVariant = variantId ?? spec.variants[0].id;
  const growth = overrides?.growth ?? 0;
  return {
    uid:
      overrides?.uid ??
      `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    speciesId,
    variantId: resolvedVariant,
    x: overrides?.x ?? 120 + Math.random() * 80,
    y: overrides?.y ?? 160 + (spec.depthMin + Math.random() * (spec.depthMax - spec.depthMin)) * 120,
    vx: (Math.random() > 0.5 ? 1 : -1) * spec.speed * 0.6,
    vy: (Math.random() - 0.5) * 8,
    facing: Math.random() > 0.5 ? 1 : -1,
    swimPhase: Math.random() * Math.PI * 2,
    growth,
    stage: computeGrowthStage(growth),
    hunger: overrides?.hunger ?? 75,
    breedCooldown: overrides?.breedCooldown ?? 45,
    dewTimer: overrides?.dewTimer ?? 4 + Math.random() * 6,
    curiosityTimer: 0,
  };
}

export interface StoreListener {
  (): void;
}

export class GameStore {
  dew = 60;
  bottle: BottleShapeId = 'round';
  ownedBottles: BottleShapeId[] = ['round'];
  ownedDecor: string[] = ['vallisneria', 'river_pebbles'];
  activeDecor: string[] = ['vallisneria', 'river_pebbles'];
  creatures: Creature[] = [];
  discovered: Set<string> = new Set();
  offlineReward = 0;

  private listeners = new Set<StoreListener>();
  private storage: Storage | null;

  constructor(storage?: Storage | null) {
    this.storage =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    this.loadOrInit();
  }

  subscribe(listener: StoreListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(): void {
    for (const fn of this.listeners) fn();
  }

  private initStarterTank(): void {
    this.dew = 60;
    this.bottle = 'round';
    this.ownedBottles = ['round'];
    this.ownedDecor = ['vallisneria', 'river_pebbles'];
    this.activeDecor = ['vallisneria', 'river_pebbles'];
    this.creatures = [
      createCreature('neon_tetra', 'classic', { growth: 55, x: 130, y: 190 }),
      createCreature('neon_tetra', 'classic', { growth: 45, x: 190, y: 215 }),
      createCreature('crystal_shrimp', 'crimson', { growth: 60, x: 155, y: 286 }),
    ];
    this.discovered = new Set([
      getDiscoveryKey('neon_tetra', 'classic'),
      getDiscoveryKey('crystal_shrimp', 'crimson'),
    ]);
  }

  private loadOrInit(): void {
    if (!this.storage) {
      this.initStarterTank();
      return;
    }
    try {
      const raw = this.storage.getItem(SAVE_STORAGE_KEY);
      if (!raw) {
        this.initStarterTank();
        return;
      }
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.creatures)) {
        this.initStarterTank();
        return;
      }

      this.dew = typeof parsed.dew === 'number' && Number.isFinite(parsed.dew) ? Math.max(0, parsed.dew) : 60;
      this.bottle = parsed.bottle && BOTTLE_MAP[parsed.bottle] ? parsed.bottle : 'round';
      this.ownedBottles = Array.isArray(parsed.ownedBottles) && parsed.ownedBottles.length > 0
        ? parsed.ownedBottles.filter((b): b is BottleShapeId => Boolean(BOTTLE_MAP[b]))
        : ['round'];
      if (!this.ownedBottles.includes('round')) this.ownedBottles.unshift('round');

      this.ownedDecor = Array.isArray(parsed.ownedDecor)
        ? parsed.ownedDecor.filter((id) => Boolean(DECOR_MAP[id]))
        : ['vallisneria', 'river_pebbles'];
      this.activeDecor = Array.isArray(parsed.activeDecor)
        ? parsed.activeDecor.filter((id) => this.ownedDecor.includes(id))
        : [...this.ownedDecor];

      this.creatures = parsed.creatures
        .filter((c) => c && SPECIES_MAP[c.speciesId])
        .slice(0, MAX_CREATURES)
        .map((c) =>
          createCreature(c.speciesId, c.variantId, {
            uid: c.uid,
            growth: typeof c.growth === 'number' ? Math.max(0, Math.min(100, c.growth)) : 0,
            x: typeof c.x === 'number' ? c.x : 160,
            y: typeof c.y === 'number' ? c.y : 210,
          })
        );

      if (this.creatures.length === 0) {
        this.creatures.push(createCreature('neon_tetra', 'classic', { growth: 50 }));
      }

      this.discovered = new Set(
        Array.isArray(parsed.discovered) ? parsed.discovered : []
      );
      for (const c of this.creatures) {
        this.discovered.add(getDiscoveryKey(c.speciesId, c.variantId));
      }

      if (typeof parsed.lastSavedAt === 'number') {
        const elapsedSec = Math.min(
          MAX_OFFLINE_SECONDS,
          Math.max(0, (Date.now() - parsed.lastSavedAt) / 1000)
        );
        if (elapsedSec >= 60) {
          const reward = this.calculateOfflineReward(elapsedSec);
          if (reward > 0) {
            this.dew += reward;
            this.offlineReward = reward;
          }
        }
      }
    } catch {
      this.initStarterTank();
    }
  }

  getDewPerMinute(): number {
    let total = 0;
    for (const c of this.creatures) {
      total += SPECIES_MAP[c.speciesId].dewRate;
    }
    for (const decorId of this.activeDecor) {
      const decor = DECOR_MAP[decorId];
      if (decor) total += decor.dewBonus;
    }
    return total;
  }

  calculateOfflineReward(elapsedSeconds: number): number {
    const capped = Math.min(MAX_OFFLINE_SECONDS, Math.max(0, elapsedSeconds));
    const minutes = capped / 60;
    // 离线按 40% 温和产出，确保回归有惊喜且不通胀
    return Math.floor(this.getDewPerMinute() * minutes * 0.4);
  }

  addDew(amount: number): void {
    if (amount <= 0) return;
    this.dew += amount;
    this.emit();
  }

  recordDiscovery(speciesId: SpeciesId, variantId: string): boolean {
    const key = getDiscoveryKey(speciesId, variantId);
    if (this.discovered.has(key)) return false;
    this.discovered.add(key);
    this.emit();
    return true;
  }

  buyCreature(speciesId: SpeciesId): { ok: boolean; reason?: string; creature?: Creature; isNew?: boolean } {
    const spec = SPECIES_MAP[speciesId];
    if (!spec) return { ok: false, reason: '未知物种' };
    if (this.creatures.length >= MAX_CREATURES) {
      return { ok: false, reason: `生态瓶已满（最多 ${MAX_CREATURES} 只）` };
    }
    if (this.dew < spec.cost) {
      return { ok: false, reason: '微光不足' };
    }
    this.dew -= spec.cost;
    const creature = createCreature(speciesId, spec.variants[0].id, { growth: 0 });
    this.creatures.push(creature);
    const isNew = this.recordDiscovery(creature.speciesId, creature.variantId);
    this.save();
    this.emit();
    return { ok: true, creature, isNew };
  }

  buyOrToggleDecor(decorId: string): { ok: boolean; reason?: string; active?: boolean } {
    const decor = DECOR_MAP[decorId];
    if (!decor) return { ok: false, reason: '未知造景' };

    if (this.ownedDecor.includes(decorId)) {
      if (this.activeDecor.includes(decorId)) {
        this.activeDecor = this.activeDecor.filter((id) => id !== decorId);
        this.save();
        this.emit();
        return { ok: true, active: false };
      }
      this.activeDecor.push(decorId);
      this.save();
      this.emit();
      return { ok: true, active: true };
    }

    if (this.dew < decor.cost) {
      return { ok: false, reason: '微光不足' };
    }
    this.dew -= decor.cost;
    this.ownedDecor.push(decorId);
    this.activeDecor.push(decorId);
    this.save();
    this.emit();
    return { ok: true, active: true };
  }

  buyOrSelectBottle(bottleId: BottleShapeId): { ok: boolean; reason?: string } {
    const cfg = BOTTLE_MAP[bottleId];
    if (!cfg) return { ok: false, reason: '未知瓶型' };

    if (this.ownedBottles.includes(bottleId)) {
      this.bottle = bottleId;
      this.save();
      this.emit();
      return { ok: true };
    }

    if (this.dew < cfg.cost) {
      return { ok: false, reason: '微光不足' };
    }
    this.dew -= cfg.cost;
    this.ownedBottles.push(bottleId);
    this.bottle = bottleId;
    this.save();
    this.emit();
    return { ok: true };
  }

  save(now: number = Date.now()): void {
    if (!this.storage) return;
    const payload: SaveData = {
      version: SAVE_VERSION,
      dew: Math.floor(this.dew),
      bottle: this.bottle,
      ownedBottles: [...this.ownedBottles],
      ownedDecor: [...this.ownedDecor],
      activeDecor: [...this.activeDecor],
      creatures: this.creatures.map((c) => ({
        uid: c.uid,
        speciesId: c.speciesId,
        variantId: c.variantId,
        growth: c.growth,
        stage: c.stage,
        x: Math.round(c.x),
        y: Math.round(c.y),
      })),
      discovered: Array.from(this.discovered),
      lastSavedAt: now,
    };
    try {
      this.storage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // 忽略配额异常
    }
  }
}
