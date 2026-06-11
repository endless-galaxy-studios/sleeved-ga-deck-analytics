/**
 * Hipster scoring for Grand Archive decks.
 *
 * A "hipster score" measures how original (non-meta) a deck is, as a
 * percentile from 0 to 100.
 *
 * - Score 0:   deck composed entirely of the most-played cards in the meta
 * - Score 100: deck composed entirely of cards never seen in any other deck
 *
 * Algorithm:
 * 1. Rank all cards in the CardUsageMap by total weighted usage (descending).
 * 2. For each card in the deck, find its percentile rank in the global distribution.
 *    Percentile = (rank / totalCards) × 100, where rank 1 = most popular.
 *    A card at rank 1 of 1000 cards → percentile = 0.1% → not hipster.
 *    A card at rank 1000 of 1000 → percentile = 100% → maximally hipster.
 * 3. Cards NOT in the usage map → percentile 100 (never seen = maximally hipster).
 * 4. Return the mean percentile across all cards in the deck
 *    (weighted by quantity × zone weight to reflect actual deck composition).
 */

import type { DeckInput, CardUsageMap } from './types.js';

const MATERIAL_WEIGHT = 3;
const MAIN_WEIGHT = 1;
const SIDEBOARD_WEIGHT = 2 / 3;

/**
 * Build a sorted array of [cardName, totalUsage] pairs, sorted descending by usage.
 * This array is used to compute percentile ranks.
 */
function buildRankedUsage(usage: CardUsageMap): Array<{ name: string; rank: number }> {
  const sorted = [...usage.entries()].sort((a, b) => b[1] - a[1]);
  return sorted.map(([name], index) => ({ name, rank: index + 1 }));
}

/**
 * Build a lookup map from card name → percentile rank (0–100).
 * rank 1 (most popular) → percentile close to 0
 * rank N (least popular) → percentile close to 100
 */
function buildPercentileMap(
  rankedUsage: Array<{ name: string; rank: number }>,
  total: number,
): Map<string, number> {
  const map = new Map<string, number>();
  for (const { name, rank } of rankedUsage) {
    // Convert 1-based rank to 0–100 percentile
    // rank=1 → percentile ≈ 0 (most meta)
    // rank=total → percentile = 100 (most hipster)
    const percentile = ((rank - 1) / Math.max(total - 1, 1)) * 100;
    map.set(name, percentile);
  }
  return map;
}

/**
 * Calculate the hipster score for a deck given a population-level CardUsageMap.
 *
 * Returns a float in [0, 100]:
 *   0   = fully meta (all top-played cards)
 *   100 = fully hipster (all never-played cards)
 *
 * Cards not in the usage map receive percentile 100 (maximally hipster).
 */
export function hipsterScore(deck: DeckInput, usage: CardUsageMap): number {
  if (usage.size === 0) {
    // No usage data: all cards are equally "unknown" → maximally hipster
    return 100;
  }

  const rankedUsage = buildRankedUsage(usage);
  const totalCards = usage.size;
  const percentileMap = buildPercentileMap(rankedUsage, totalCards);

  // Collect weighted (name, percentile) pairs for all deck cards
  let totalWeight = 0;
  let weightedPercentileSum = 0;

  for (const card of deck.material) {
    const w = card.quantity * MATERIAL_WEIGHT;
    const p = percentileMap.get(card.name) ?? 100;
    weightedPercentileSum += p * w;
    totalWeight += w;
  }
  for (const card of deck.main) {
    const w = card.quantity * MAIN_WEIGHT;
    const p = percentileMap.get(card.name) ?? 100;
    weightedPercentileSum += p * w;
    totalWeight += w;
  }
  for (const card of deck.sideboard) {
    const w = card.quantity * SIDEBOARD_WEIGHT;
    const p = percentileMap.get(card.name) ?? 100;
    weightedPercentileSum += p * w;
    totalWeight += w;
  }

  if (totalWeight === 0) return 100;

  return weightedPercentileSum / totalWeight;
}
