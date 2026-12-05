import { describe, expect, it } from 'vitest';
import { migrateState } from '../src/lib/store';
import { SPECIES, coatFor, speciesInfo } from '../src/lib/pets';

describe('store migration', () => {
  it('keeps a v1 cat as a cat with the same coat', () => {
    const v1 = { name: 'ana', pet: { name: 'Tofu', color: 'calico', fit: 'bow', visible: true } };
    const v2 = migrateState(v1, 1) as unknown as { name: string; pet: Record<string, unknown> };
    expect(v2.name).toBe('ana');
    expect(v2.pet).toEqual({ species: 'cat', coat: 'calico', name: 'Tofu', fit: 'bow', visible: true });
  });

  it('leaves v2 state alone', () => {
    const v2 = { pet: { species: 'corgi', coat: 'tri', name: 'Biscuit', fit: 'none', visible: true } };
    expect(migrateState(structuredClone(v2), 2)).toEqual(v2);
  });
});

describe('pets catalog', () => {
  it('has the four species, each with a default name and coats', () => {
    expect(SPECIES.map((s) => s.id)).toEqual(['cat', 'corgi', 'bunny', 'capybara']);
    for (const s of SPECIES) {
      expect(s.defaultName).toBeTruthy();
      expect(s.coats.length).toBeGreaterThan(1);
      expect(s.lines.length).toBeGreaterThan(3);
    }
  });

  it('falls back to the first coat for an unknown coat id', () => {
    expect(coatFor('bunny', 'ginger').id).toBe('white');
    expect(coatFor('cat', 'calico').patch).toBeTruthy();
    expect(speciesInfo('capybara').speed).toBeLessThan(speciesInfo('corgi').speed);
  });
});
