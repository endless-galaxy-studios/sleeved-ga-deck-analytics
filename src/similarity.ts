/**
 * Deck similarity and hashing functions for Grand Archive.
 *
 * Weighting scheme (per copy):
 *   material: 3 points
 *   main:     1 point
 *   sideboard: 2/3 point (≈ 0.667)
 *
 * Similarity formula:
 *   sum of min(weightA, weightB) per shared card
 *   ─────────────────────────────────────────────  × 100
 *      max(totalWeightA, totalWeightB)
 */

import { createHash } from 'node:crypto';
import type { DeckInput } from './types.js';

const MATERIAL_WEIGHT = 3;
const MAIN_WEIGHT = 1;
const SIDEBOARD_WEIGHT = 2 / 3;

/**
 * Build a map of card name → total weighted score for one deck.
 */
function buildWeightMap(deck: DeckInput): Map<string, number> {
  const map = new Map<string, number>();

  for (const card of deck.material) {
    map.set(card.name, (map.get(card.name) ?? 0) + card.quantity * MATERIAL_WEIGHT);
  }
  for (const card of deck.main) {
    map.set(card.name, (map.get(card.name) ?? 0) + card.quantity * MAIN_WEIGHT);
  }
  for (const card of deck.sideboard) {
    map.set(card.name, (map.get(card.name) ?? 0) + card.quantity * SIDEBOARD_WEIGHT);
  }

  return map;
}

/** Sum all values in a weight map. */
function totalWeight(map: Map<string, number>): number {
  let total = 0;
  for (const v of map.values()) total += v;
  return total;
}

/**
 * Compute the similarity between two decks as a 0–100 float.
 *
 * - Identical decks return exactly 100.
 * - Completely disjoint decks (no shared cards) return exactly 0.
 * - Partial overlap returns a proportional value.
 */
export function deckSimilarity(a: DeckInput, b: DeckInput): number {
  const mapA = buildWeightMap(a);
  const mapB = buildWeightMap(b);

  const totalA = totalWeight(mapA);
  const totalB = totalWeight(mapB);

  if (totalA === 0 && totalB === 0) return 100;
  if (totalA === 0 || totalB === 0) return 0;

  // Sum of min weights for each shared card
  let sharedWeight = 0;
  for (const [card, weightA] of mapA) {
    const weightB = mapB.get(card) ?? 0;
    if (weightB > 0) {
      sharedWeight += Math.min(weightA, weightB);
    }
  }

  const denominator = Math.max(totalA, totalB);
  return (sharedWeight / denominator) * 100;
}

/**
 * Produce a deterministic hex-string hash for a deck.
 *
 * The hash is input-order-independent: cards are sorted alphabetically
 * before hashing. Two decks with the same cards in the same quantities
 * (across all zones) will produce identical hashes regardless of the
 * order they were listed in the input.
 *
 * Hash format: SHA-256 of a deterministic string representation.
 * Format per card entry: "zone:name:quantity"
 * Entries are sorted by zone (material, main, sideboard), then by name.
 */
export function deckHash(deck: DeckInput): string {
  // Collect all zone/card/quantity triples
  const entries: string[] = [];

  for (const card of deck.material) {
    entries.push(`material:${card.name}:${card.quantity}`);
  }
  for (const card of deck.main) {
    entries.push(`main:${card.name}:${card.quantity}`);
  }
  for (const card of deck.sideboard) {
    entries.push(`sideboard:${card.name}:${card.quantity}`);
  }

  // Sort for input-order independence
  entries.sort();

  const input = entries.join('\n');
  return createHash('sha256').update(input).digest('hex');
}
