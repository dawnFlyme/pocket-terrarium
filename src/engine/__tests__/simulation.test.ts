import { describe, expect, it } from 'vitest';
import { createCreature, GameStore } from '../../state/store';
import { getWaterSpanAtY, WATER_BOTTOM_Y, WATER_TOP_Y } from '../bounds';
import { rollOffspringVariant, TerrariumSimulation } from '../simulation';

describe('TerrariumSimulation', () => {
  it('keeps creatures inside bottle water bounds after simulation steps', () => {
    const store = new GameStore(null);
    const sim = new TerrariumSimulation(store);

    for (let i = 0; i < 120; i++) {
      sim.update(0.05);
    }

    for (const c of store.creatures) {
      expect(c.y).toBeGreaterThanOrEqual(WATER_TOP_Y);
      expect(c.y).toBeLessThanOrEqual(WATER_BOTTOM_Y);
      const span = getWaterSpanAtY(store.bottle, c.y, 17);
      expect(c.x).toBeGreaterThanOrEqual(span.minX - 1);
      expect(c.x).toBeLessThanOrEqual(span.maxX + 1);
    }
  });

  it('spawns food and lets fish eat it to grow and gain dew', () => {
    const store = new GameStore(null);
    const sim = new TerrariumSimulation(store);
    const fish = store.creatures[0];
    const initialGrowth = fish.growth;
    const initialDew = store.dew;

    sim.particles.foodPellets.push({
      id: 'test-food',
      x: fish.x + 2,
      y: fish.y + 1,
      vy: 0,
      swayPhase: 0,
      age: 0,
    });

    sim.update(0.05);

    expect(sim.particles.foodPellets.length).toBe(0);
    expect(fish.growth).toBeGreaterThan(initialGrowth + 10);
    expect(store.dew).toBeGreaterThanOrEqual(initialDew + 2);
  });

  it('scrubs algae patches and awards dew once cleared', () => {
    const store = new GameStore(null);
    const sim = new TerrariumSimulation(store);
    sim.algae = [{ id: 'a1', x: 160, y: 200, radius: 20, opacity: 0.2 }];
    const beforeDew = store.dew;

    const reward = sim.scrubAlgaeAt(160, 200);
    expect(reward).toBeGreaterThan(0);
    expect(sim.algae.length).toBe(0);
    expect(store.dew).toBe(beforeDew + reward);
  });

  it('breeds mature pairs and rolls mythic variants on low rng', () => {
    expect(rollOffspringVariant('neon_tetra', () => 0.01)).toBe('moonlight');
    expect(rollOffspringVariant('neon_tetra', () => 0.9)).toBe('classic');

    const store = new GameStore(null);
    store.creatures = [
      createCreature('guppy', 'sunset', { growth: 100, breedCooldown: 0, x: 150, y: 190 }),
      createCreature('guppy', 'sunset', { growth: 100, breedCooldown: 0, x: 170, y: 190 }),
    ];
    const sim = new TerrariumSimulation(store);
    const baby = sim.tryBreeding(1, () => 0.01);

    expect(baby).not.toBeNull();
    expect(baby?.variantId).toBe('gilded');
    expect(store.discovered.has('guppy:gilded')).toBe(true);
  });
});
