/**
 * Tests for deckSimilarity() and deckHash().
 */

import { describe, it, expect } from 'vitest';
import { deckSimilarity, deckHash } from '../src/similarity.js';
import type { DeckInput } from '../src/types.js';

// ─── Test fixtures ───────────────────────────────────────────────────────────

const DECK_A: DeckInput = {
  material: [
    { name: 'Spirit of Fire', quantity: 1 },
    { name: 'Lorraine, Wandering Warrior', quantity: 1 },
    { name: 'Backup Charger', quantity: 1 },
  ],
  main: [
    { name: 'Arthur, Young Heir', quantity: 4 },
    { name: 'Blazing Throw', quantity: 4 },
    { name: 'Red Hare, Unrivaled Stallion', quantity: 4 },
  ],
  sideboard: [
    { name: 'Smoke Out', quantity: 3 },
  ],
};

// Identical to DECK_A (same cards, same quantities)
const DECK_A_COPY: DeckInput = {
  material: [
    { name: 'Spirit of Fire', quantity: 1 },
    { name: 'Lorraine, Wandering Warrior', quantity: 1 },
    { name: 'Backup Charger', quantity: 1 },
  ],
  main: [
    { name: 'Arthur, Young Heir', quantity: 4 },
    { name: 'Blazing Throw', quantity: 4 },
    { name: 'Red Hare, Unrivaled Stallion', quantity: 4 },
  ],
  sideboard: [
    { name: 'Smoke Out', quantity: 3 },
  ],
};

// Completely different cards from DECK_A
const DECK_B: DeckInput = {
  material: [
    { name: 'Spirit of Water', quantity: 1 },
    { name: 'Diana, Aether Dilettante', quantity: 1 },
    { name: 'Aquamirage Whisper', quantity: 1 },
  ],
  main: [
    { name: 'Weaving Manastream', quantity: 4 },
    { name: 'Krustallan Archer', quantity: 4 },
    { name: 'Frostsworn Paladin', quantity: 4 },
  ],
  sideboard: [
    { name: 'Glacial Evocation', quantity: 2 },
  ],
};

// Partially overlapping with DECK_A (shares Arthur + Red Hare in main)
const DECK_PARTIAL: DeckInput = {
  material: [
    { name: 'Spirit of Fire', quantity: 1 },
    { name: 'Zander, Prepared Scout', quantity: 1 },
  ],
  main: [
    { name: 'Arthur, Young Heir', quantity: 4 },
    { name: 'Dazzling Courtesan', quantity: 4 },
    { name: 'Red Hare, Unrivaled Stallion', quantity: 4 },
  ],
  sideboard: [],
};

// Deck with only material cards (no main/sideboard)
const MATERIAL_ONLY_DECK_A: DeckInput = {
  material: [{ name: 'Spirit of Fire', quantity: 1 }],
  main: [],
  sideboard: [],
};

const MATERIAL_ONLY_DECK_B: DeckInput = {
  material: [{ name: 'Spirit of Fire', quantity: 1 }],
  main: [],
  sideboard: [],
};

const MATERIAL_ONLY_DECK_C: DeckInput = {
  material: [{ name: 'Spirit of Water', quantity: 1 }],
  main: [],
  sideboard: [],
};

// ─── Tests: deckSimilarity ────────────────────────────────────────────────────

describe('deckSimilarity', () => {
  it('returns 100 for identical decks', () => {
    expect(deckSimilarity(DECK_A, DECK_A_COPY)).toBe(100);
  });

  it('returns 0 for completely different decks (no shared cards)', () => {
    expect(deckSimilarity(DECK_A, DECK_B)).toBe(0);
  });

  it('returns a value between 0 and 100 for partially overlapping decks', () => {
    const similarity = deckSimilarity(DECK_A, DECK_PARTIAL);
    expect(similarity).toBeGreaterThan(0);
    expect(similarity).toBeLessThan(100);
  });

  it('is symmetric (A vs B == B vs A)', () => {
    const ab = deckSimilarity(DECK_A, DECK_PARTIAL);
    const ba = deckSimilarity(DECK_PARTIAL, DECK_A);
    expect(Math.abs(ab - ba)).toBeLessThan(0.0001);
  });

  it('gives a self-comparison score of 100', () => {
    expect(deckSimilarity(DECK_A, DECK_A)).toBe(100);
    expect(deckSimilarity(DECK_B, DECK_B)).toBe(100);
  });

  it('returns 100 for two identical single-card decks', () => {
    expect(deckSimilarity(MATERIAL_ONLY_DECK_A, MATERIAL_ONLY_DECK_B)).toBe(100);
  });

  it('returns 0 for two single-card decks with different cards', () => {
    expect(deckSimilarity(MATERIAL_ONLY_DECK_A, MATERIAL_ONLY_DECK_C)).toBe(0);
  });

  it('material cards contribute 3x weight of main deck cards', () => {
    // Deck with 1 material card shared
    const deckWithMaterial: DeckInput = {
      material: [{ name: 'Shared Card', quantity: 1 }],
      main: [],
      sideboard: [],
    };
    // Deck with 3 main deck cards shared (same total weight as 1 material)
    const deckWithMain: DeckInput = {
      material: [],
      main: [{ name: 'Shared Card', quantity: 3 }],
      sideboard: [],
    };
    // Both should have the same weight when compared against themselves
    expect(deckSimilarity(deckWithMaterial, deckWithMaterial)).toBe(100);
    expect(deckSimilarity(deckWithMain, deckWithMain)).toBe(100);

    // Comparing material 1x against main 3x of the same card:
    // sharedWeight = min(3, 3) = 3, totalA = 3, totalB = 3 → 100%
    const simResult = deckSimilarity(deckWithMaterial, deckWithMain);
    expect(simResult).toBe(100);
  });

  it('validates material 3x weight vs main 1x weight with different quantities', () => {
    // 1 material card (weight 3) vs 1 main card (weight 1) of SAME card
    // sharedWeight = min(3, 1) = 1, max(3, 1) = 3 → 33.3%
    const deckMat: DeckInput = {
      material: [{ name: 'Card', quantity: 1 }],
      main: [],
      sideboard: [],
    };
    const deckMain: DeckInput = {
      material: [],
      main: [{ name: 'Card', quantity: 1 }],
      sideboard: [],
    };
    const sim = deckSimilarity(deckMat, deckMain);
    // Should be ~33.3% (1/3 * 100)
    expect(sim).toBeCloseTo(33.33, 1);
  });

  it('handles empty decks without throwing', () => {
    const empty: DeckInput = { material: [], main: [], sideboard: [] };
    expect(deckSimilarity(empty, empty)).toBe(100);
    expect(deckSimilarity(empty, DECK_A)).toBe(0);
    expect(deckSimilarity(DECK_A, empty)).toBe(0);
  });
});

// ─── Tests: deckHash ──────────────────────────────────────────────────────────

describe('deckHash', () => {
  it('returns a hex string', () => {
    const hash = deckHash(DECK_A);
    expect(typeof hash).toBe('string');
    expect(hash).toMatch(/^[0-9a-f]+$/);
    expect(hash.length).toBeGreaterThan(0);
  });

  it('returns the same hash for the same deck regardless of input card order', () => {
    const deckOrdered: DeckInput = {
      material: [
        { name: 'Spirit of Fire', quantity: 1 },
        { name: 'Lorraine, Wandering Warrior', quantity: 1 },
      ],
      main: [
        { name: 'Arthur, Young Heir', quantity: 4 },
        { name: 'Blazing Throw', quantity: 4 },
      ],
      sideboard: [],
    };

    // Same deck, different order
    const deckReordered: DeckInput = {
      material: [
        { name: 'Lorraine, Wandering Warrior', quantity: 1 },
        { name: 'Spirit of Fire', quantity: 1 },
      ],
      main: [
        { name: 'Blazing Throw', quantity: 4 },
        { name: 'Arthur, Young Heir', quantity: 4 },
      ],
      sideboard: [],
    };

    expect(deckHash(deckOrdered)).toBe(deckHash(deckReordered));
  });

  it('returns different hashes for different decks', () => {
    expect(deckHash(DECK_A)).not.toBe(deckHash(DECK_B));
  });

  it('returns the same hash for identical decks', () => {
    expect(deckHash(DECK_A)).toBe(deckHash(DECK_A_COPY));
  });

  it('returns different hashes when quantities differ', () => {
    const deck3x: DeckInput = {
      material: [],
      main: [{ name: 'Arthur, Young Heir', quantity: 3 }],
      sideboard: [],
    };
    const deck4x: DeckInput = {
      material: [],
      main: [{ name: 'Arthur, Young Heir', quantity: 4 }],
      sideboard: [],
    };
    expect(deckHash(deck3x)).not.toBe(deckHash(deck4x));
  });

  it('returns different hashes when zones differ (same card, different zone)', () => {
    const deckMaterial: DeckInput = {
      material: [{ name: 'Backup Charger', quantity: 1 }],
      main: [],
      sideboard: [],
    };
    const deckMain: DeckInput = {
      material: [],
      main: [{ name: 'Backup Charger', quantity: 1 }],
      sideboard: [],
    };
    // Different zones → different hash (zone is part of the hash input)
    expect(deckHash(deckMaterial)).not.toBe(deckHash(deckMain));
  });

  it('handles empty deck', () => {
    const empty: DeckInput = { material: [], main: [], sideboard: [] };
    const hash = deckHash(empty);
    expect(typeof hash).toBe('string');
    expect(hash.length).toBeGreaterThan(0);
  });

  it('produces a 64-char SHA-256 hex string', () => {
    const hash = deckHash(DECK_A);
    expect(hash.length).toBe(64);
  });
});
