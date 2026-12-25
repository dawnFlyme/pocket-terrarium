import { describe, expect, it } from 'vitest';
import {
  computeGrowthStage,
  GameStore,
  MAX_CREATURES,
  SAVE_STORAGE_KEY,
} from '../store';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe('GameStore', () => {
  it('initializes starter tank with creatures and discoveries', () => {
    const store = new GameStore(createMemoryStorage());
    expect(store.creatures.length).toBe(3);
    expect(store.dew).toBe(60);
    expect(store.discovered.size).toBe(2);
    expect(store.bottle).toBe('round');
  });

  it('computes growth stages correctly', () => {
    expect(computeGrowthStage(0)).toBe('baby');
    expect(computeGrowthStage(39.9)).toBe('baby');
    expect(computeGrowthStage(40)).toBe('adult');
    expect(computeGrowthStage(99.9)).toBe('adult');
    expect(computeGrowthStage(100)).toBe('mature');
  });

  it('buys creatures, deducts dew, unlocks discovery, and respects capacity cap', () => {
    const store = new GameStore(createMemoryStorage());
    store.addDew(1000);
    const res = store.buyCreature('guppy');
    expect(res.ok).toBe(true);
    expect(res.isNew).toBe(true);
    expect(store.discovered.has('guppy:sunset')).toBe(true);

    while (store.creatures.length < MAX_CREATURES) {
      const r = store.buyCreature('neon_tetra');
      expect(r.ok).toBe(true);
    }
    const overflow = store.buyCreature('neon_tetra');
    expect(overflow.ok).toBe(false);
  });

  it('buys and toggles decor and bottle shapes', () => {
    const store = new GameStore(createMemoryStorage());
    store.addDew(500);
    const buyDecor = store.buyOrToggleDecor('rotala_red');
    expect(buyDecor.ok).toBe(true);
    expect(buyDecor.active).toBe(true);
    expect(store.activeDecor).toContain('rotala_red');

    const toggleOff = store.buyOrToggleDecor('rotala_red');
    expect(toggleOff.ok).toBe(true);
    expect(toggleOff.active).toBe(false);
    expect(store.activeDecor).not.toContain('rotala_red');

    const buyBottle = store.buyOrSelectBottle('flask');
    expect(buyBottle.ok).toBe(true);
    expect(store.bottle).toBe('flask');
  });

  it('persists state and grants capped offline reward on reload', () => {
    const storage = createMemoryStorage();
    const store1 = new GameStore(storage);
    const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
    store1.save(twoHoursAgo);

    const store2 = new GameStore(storage);
    expect(store2.offlineReward).toBeGreaterThan(0);
    expect(store2.dew).toBe(60 + store2.offlineReward);
  });

  it('recovers gracefully from corrupted save data', () => {
    const storage = createMemoryStorage();
    storage.setItem(SAVE_STORAGE_KEY, '{not-valid-json');
    const store = new GameStore(storage);
    expect(store.creatures.length).toBe(3);
    expect(store.bottle).toBe('round');
  });
});
