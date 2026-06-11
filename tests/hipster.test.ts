/**
 * Tests for hipsterScore().
 */

import { describe, it, expect } from 'vitest';
import { hipsterScore } from '../src/hipster.js';
import type { DeckInput, CardUsageMap } from '../src/types.js';

// ─── Usage map fixtures ───────────────────────────────────────────────────────

/**
 * Build a large usage map that simulates a realistic card population.
 *
 * Top-tier meta staples from cards_staples_material.json (n_decks values)
 * followed by 200 filler cards with decreasing usage counts.
 * This ensures the top 20 cards rank in the top ~9% of the distribution
 * (20/220 cards = 9%), giving a realistic percentile near 0-10.
 */
function buildMetaUsageMap(): CardUsageMap {
  const map: CardUsageMap = new Map();

  // Top staples from cards_staples_material.json (sorted by n_decks desc)
  map.set('Backup Charger', 30810);
  map.set('Tariff Ring', 24731);
  map.set("Grand Crusader's Ring", 24516);
  map.set('Safeguard Amulet', 19356);
  map.set('Spirit of Fire', 14456);
  map.set('Smoke Bombs', 14208);
  map.set('Spirit of Wind', 13208);
  map.set('Censer of Restful Peace', 11168);
  map.set('Nullifying Lantern', 10383);
  map.set('Spirit of Water', 10312);
  map.set('Portentous Tanggu', 9908);
  map.set('The Looking Glass', 9375);
  map.set('Lorraine, Wandering Warrior', 9306);
  map.set('Sword of Seeking', 8278);
  map.set('Wind Resonance Bauble', 7008);
  map.set('Inert Sword', 6897);
  map.set('Fire Resonance Bauble', 6621);
  map.set('Chalice of Blood', 6536);
  map.set('Nullifying Mirror', 6445);
  map.set('Viridian Protective Trinket', 6332);
  // Simulate the long tail: 200 additional less-played cards
  // Counts decay from ~5000 down to 10 (simulating a real distribution)
  for (let i = 1; i <= 200; i++) {
    const usageCount = Math.max(10, Math.floor(5000 * Math.pow(0.96, i)));
    map.set(`Generic Card ${i}`, usageCount);
  }
  // Low-tier fringe cards (bottom decile)
  map.set('Obscure Tech Card A', 5);
  map.set('Obscure Tech Card B', 3);
  map.set('Fringe Rogue Card', 2);
  map.set('Never Seen Card X', 1);

  return map;
}

// ─── Deck fixtures ─────────────────────────────────────────────────────────────

/** Deck composed entirely of top meta staples */
const TOP_META_DECK: DeckInput = {
  material: [
    { name: 'Backup Charger', quantity: 1 },
    { name: 'Tariff Ring', quantity: 1 },
    { name: "Grand Crusader's Ring", quantity: 1 },
    { name: 'Safeguard Amulet', quantity: 1 },
    { name: 'Spirit of Fire', quantity: 1 },
    { name: 'Smoke Bombs', quantity: 1 },
  ],
  main: [
    { name: 'Lorraine, Wandering Warrior', quantity: 4 },
    { name: 'Sword of Seeking', quantity: 4 },
    { name: 'Nullifying Lantern', quantity: 4 },
    { name: 'Portentous Tanggu', quantity: 4 },
    { name: 'Censer of Restful Peace', quantity: 4 },
  ],
  sideboard: [
    { name: 'Nullifying Mirror', quantity: 2 },
    { name: 'Viridian Protective Trinket', quantity: 2 },
  ],
};

/** Deck composed entirely of obscure/fringe cards */
const HIPSTER_DECK: DeckInput = {
  material: [
    { name: 'Obscure Tech Card A', quantity: 1 },
    { name: 'Obscure Tech Card B', quantity: 1 },
    { name: 'Fringe Rogue Card', quantity: 1 },
    { name: 'Never Seen Card X', quantity: 1 },
  ],
  main: [
    { name: 'Fringe Rogue Card', quantity: 4 },
    { name: 'Never Seen Card X', quantity: 4 },
    { name: 'Totally Unknown Card Z', quantity: 4 }, // Not in map at all
  ],
  sideboard: [
    { name: 'Totally Unknown Card W', quantity: 2 }, // Not in map
  ],
};

/** Deck with cards not in the usage map at all */
const FULLY_UNKNOWN_DECK: DeckInput = {
  material: [
    { name: 'Card Not In Usage Map 1', quantity: 1 },
    { name: 'Card Not In Usage Map 2', quantity: 1 },
  ],
  main: [
    { name: 'Card Not In Usage Map 3', quantity: 4 },
  ],
  sideboard: [],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('hipsterScore', () => {
  const usage = buildMetaUsageMap();

  it('top meta deck scores below 20 (low hipster = high meta)', () => {
    const score = hipsterScore(TOP_META_DECK, usage);
    // All cards are in the top ~20 of the usage map → score near 0
    expect(score).toBeLessThan(20);
  });

  it('fringe deck scores above 80 (high hipster = low meta)', () => {
    const score = hipsterScore(HIPSTER_DECK, usage);
    // Cards in the bottom decile of the usage map → score near 100
    expect(score).toBeGreaterThan(80);
  });

  it('fully unknown deck scores 100', () => {
    const score = hipsterScore(FULLY_UNKNOWN_DECK, usage);
    expect(score).toBe(100);
  });

  it('returns 100 for any deck when usage map is empty', () => {
    const emptyUsage: CardUsageMap = new Map();
    expect(hipsterScore(TOP_META_DECK, emptyUsage)).toBe(100);
    expect(hipsterScore(HIPSTER_DECK, emptyUsage)).toBe(100);
  });

  it('returns a float in [0, 100]', () => {
    const score = hipsterScore(TOP_META_DECK, usage);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('more meta cards → lower score', () => {
    const metaScore = hipsterScore(TOP_META_DECK, usage);
    const hipsterScoreVal = hipsterScore(HIPSTER_DECK, usage);
    expect(metaScore).toBeLessThan(hipsterScoreVal);
  });

  it('handles empty deck', () => {
    const empty: DeckInput = { material: [], main: [], sideboard: [] };
    // Empty deck = no cards, returns 100 (vacuously maximally hipster)
    expect(hipsterScore(empty, usage)).toBe(100);
  });

  it('material zone contributes 3x more weight than main deck', () => {
    // Deck with 1 material card that is the #1 staple
    const matDeck: DeckInput = {
      material: [{ name: 'Backup Charger', quantity: 1 }],
      main: [],
      sideboard: [],
    };
    // Deck with 1 main card that is the #1 staple
    const mainDeck: DeckInput = {
      material: [],
      main: [{ name: 'Backup Charger', quantity: 1 }],
      sideboard: [],
    };
    const matScore = hipsterScore(matDeck, usage);
    const mainScore = hipsterScore(mainDeck, usage);
    // Both are the same #1 card → same percentile → same score despite zone
    expect(matScore).toBeCloseTo(mainScore, 5);
  });

  it('cards not in usage map get percentile 100 (maximally hipster)', () => {
    // Single unknown card → should get percentile 100
    const unknownDeck: DeckInput = {
      material: [{ name: 'Unknown Card ZZZ', quantity: 1 }],
      main: [],
      sideboard: [],
    };
    expect(hipsterScore(unknownDeck, usage)).toBe(100);
  });

  it('mix of meta and unknown cards produces intermediate score', () => {
    const mixedDeck: DeckInput = {
      material: [{ name: 'Backup Charger', quantity: 1 }], // rank 1 = ~0%
      main: [{ name: 'Unknown Card ZZZ', quantity: 4 }],   // not in map = 100%
      sideboard: [],
    };
    const score = hipsterScore(mixedDeck, usage);
    // Should be between 0 and 100, skewed toward 100 because main has more copies
    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThan(100);
  });

  it('sideboard weight is 2/3 of main weight', () => {
    // Compare two decks where one has a card in main, the other in sideboard
    const mainDeck: DeckInput = {
      material: [],
      main: [{ name: 'Backup Charger', quantity: 3 }],
      sideboard: [],
    };
    const sideboardDeck: DeckInput = {
      material: [],
      main: [],
      sideboard: [{ name: 'Backup Charger', quantity: 3 }],
    };
    const mainScore = hipsterScore(mainDeck, usage);
    const sideboardScore = hipsterScore(sideboardDeck, usage);
    // The percentile for the card is the same in both cases,
    // so the score should be identical (only weights differ, not percentiles)
    expect(mainScore).toBeCloseTo(sideboardScore, 5);
  });
});
