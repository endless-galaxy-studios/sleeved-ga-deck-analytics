/**
 * Grand Archive deck archetype classifier.
 *
 * Classification pipeline:
 * 1. Exact match: try all rules in priority order; first match wins.
 * 2. Heuristic: identify champion card from material zone, infer element,
 *    map to "Element Champion" archetype name pattern.
 * 3. Unclassified: return null archetype.
 */

import type { DeckInput, ClassificationResult, CardTypeResolver, ClassifyDeckOpts } from './types.js';
import { ARCHETYPE_RULES } from './archetypes/index.js';
import type { ArchetypeRule } from './archetypes/index.js';

/** Overrides for spirit cards that don't follow the "Spirit of {Element}" pattern. */
const SPIRIT_ELEMENT_OVERRIDES: Record<string, string> = {
  'Spirit of Slime': 'Norm',
  'Spirit of Chess': 'Norm',
};

/** Extract the element from a spirit card name, or null if not a spirit card. */
function extractSpiritElement(cardName: string): string | null {
  if (SPIRIT_ELEMENT_OVERRIDES[cardName]) return SPIRIT_ELEMENT_OVERRIDES[cardName];
  // "Spirit of {Element}", "{Name}, Spirit of {Element}", "Spirit of {Adj} {Element}"
  const idx = cardName.indexOf('Spirit of ');
  if (idx === -1) return null;
  const afterSpirit = cardName.slice(idx + 10).trim();
  if (!afterSpirit) return null;
  const lastWord = afterSpirit.split(/\s+/).pop()!;
  return lastWord;
}

/**
 * Extract the champion's base name from their full card name.
 * WATCHFOR: champions that don't follow "{Name}, {Title}" convention
 */
function extractChampionName(cardName: string): string {
  const commaIdx = cardName.indexOf(',');
  return commaIdx === -1 ? cardName : cardName.slice(0, commaIdx).trim();
}

/** Collect all card names across all zones of a deck into a Set. */
function allCardNames(deck: DeckInput): Set<string> {
  const names = new Set<string>();
  for (const card of [...deck.material, ...deck.main, ...deck.sideboard]) {
    names.add(card.name);
  }
  return names;
}

/** Build a map of card name -> quantity for efficient lookup. */
function buildQuantityMap(deck: DeckInput): Map<string, number> {
  const map = new Map<string, number>();
  for (const card of [...deck.material, ...deck.main, ...deck.sideboard]) {
    map.set(card.name, (map.get(card.name) ?? 0) + card.quantity);
  }
  return map;
}

/**
 * Check whether a deck matches a given archetype rule.
 * Returns true if all required cards are present (at >= minQuantity),
 * no excluded cards are present, and any combo/type constraints are satisfied.
 */
function matchesRule(
  deck: DeckInput,
  rule: ArchetypeRule,
  cardNames: Set<string>,
  quantityMap: Map<string, number>,
  primaryElement: string | null,
  resolver?: CardTypeResolver,
): boolean {
  // Check element requirement
  if (rule.requiredElement !== undefined && rule.requiredElement !== primaryElement) {
    return false;
  }

  // Check all required cards are present at sufficient quantity
  for (const req of rule.requiredCards) {
    const qty = quantityMap.get(req.name) ?? 0;
    const minQty = req.minQuantity ?? 1;
    if (qty < minQty) {
      return false;
    }
  }

  // Check no excluded cards are present
  if (rule.excludedCards !== undefined) {
    for (const excluded of rule.excludedCards) {
      if (cardNames.has(excluded)) {
        return false;
      }
    }
  }

  // Check combo requirement: at least one combo must have ALL named cards present
  if (rule.requireCombos !== undefined) {
    const satisfied = rule.requireCombos.some(
      combo => combo.every(name => cardNames.has(name))
    );
    if (!satisfied) return false;
  }

  // Check type-count constraints (skipped entirely when no resolver is provided)
  if (rule.requireTypes !== undefined && resolver !== undefined) {
    const cardTypeCounts = new Map<string, number>();
    for (const card of [...deck.material, ...deck.main, ...deck.sideboard]) {
      const cardTypes = resolver.getCardTypes(card.name);
      if (cardTypes === null) continue;
      for (const cardType of cardTypes) {
        cardTypeCounts.set(cardType, (cardTypeCounts.get(cardType) ?? 0) + card.quantity);
      }
    }
    for (const [cardType, threshold] of Object.entries(rule.requireTypes)) {
      const count = cardTypeCounts.get(cardType) ?? 0;
      if (threshold > 0 && count < threshold) return false;
      if (threshold < 0 && count > -threshold) return false;
    }
  }

  return true;
}

/**
 * Determine the primary element of a deck by looking for Spirit cards
 * in the material zone.
 */
function detectElement(deck: DeckInput): string | null {
  for (const card of deck.material) {
    const element = extractSpiritElement(card.name);
    if (element) return element;
  }
  return null;
}

/**
 * Identify the most likely "champion card" in a deck.
 *
 * When a resolver is provided:
 * - Only cards whose type is 'champion' are considered candidates.
 * - Candidates are sorted by level descending so the highest evolution form wins.
 *
 * Without a resolver (heuristic mode):
 * - All non-spirit material cards are candidates.
 * - Candidates remain in insertion order; the first is selected.
 * - Callers that need accurate champion selection for multi-level decks should
 *   provide a CardTypeResolver.
 */
function detectChampionCard(deck: DeckInput, resolver?: CardTypeResolver): string | null {
  const candidates: Array<{ name: string; quantity: number }> = [];

  for (const card of deck.material) {
    if (extractSpiritElement(card.name) !== null) continue;
    if (resolver !== undefined) {
      const cardType = resolver.getType(card.name);
      if (cardType !== 'champion') continue;
    }
    // No else needed — heuristic fallback allows all non-spirit material cards
    // as champion candidates.
    candidates.push(card);
  }

  if (candidates.length === 0) return null;

  if (resolver !== undefined) {
    // Sort by level descending — highest evolution form wins.
    candidates.sort(
      (a, b) => (resolver.getLevel(b.name) ?? 0) - (resolver.getLevel(a.name) ?? 0),
    );
  }
  // Without resolver, candidates remain in insertion order (first non-spirit material card wins).

  return candidates[0]?.name ?? null;
}

/**
 * Attempt heuristic classification when no exact rule matched.
 * Maps champion card + element to a canonical archetype name.
 *
 * Example: "Lorraine, Spirit Ruler" + "Wind" → "Wind Spirit Ruler Lorraine"
 * Fallback: "Lorraine, Spirit Ruler" + "Wind" → "Wind Lorraine" (generic)
 */
function heuristicClassify(
  championCard: string | null,
  element: string | null,
): { archetype: string | null; champion_card: string | null } {
  if (championCard === null) {
    return { archetype: null, champion_card: null };
  }

  const elementPrefix = element !== null ? `${element} ` : '';
  const normalizedChampion = extractChampionName(championCard);

  // Build a generic archetype name: "Element ChampionName"
  const archetype = `${elementPrefix}${normalizedChampion}`.trim();

  return { archetype, champion_card: championCard };
}

/**
 * Classify a Grand Archive deck into an archetype.
 *
 * Classification order:
 * 1. Exact rule match (all requiredCards present, no excludedCards present)
 * 2. Heuristic (champion card + element → archetype name pattern)
 * 3. Unclassified
 *
 * Provide `opts.cardTypes` for accurate champion detection in multi-level decks.
 * Without it, the classifier uses a heuristic that picks the first non-spirit
 * material card as the champion.
 */
export function classifyDeck(deck: DeckInput, opts?: ClassifyDeckOpts): ClassificationResult {
  const cardNames = allCardNames(deck);
  const quantityMap = buildQuantityMap(deck);
  const primaryElement = detectElement(deck);
  const championCard = detectChampionCard(deck, opts?.cardTypes);

  // Phase 1: Exact rule matching — try rules in priority order (descending)
  const sortedRules = [...ARCHETYPE_RULES].sort((a, b) => b.priority - a.priority);

  const matchedRuleNames: string[] = [];
  for (const rule of sortedRules) {
    if (matchesRule(deck, rule, cardNames, quantityMap, primaryElement, opts?.cardTypes)) {
      matchedRuleNames.push(rule.name);
      // First match wins
      return {
        archetype: rule.name,
        champion_card: championCard,
        elements: primaryElement !== null ? [primaryElement] : [],
        confidence: 'exact',
        matched_rules: [rule.name],
      };
    }
  }

  // Phase 2: Heuristic classification (champion detected but no exact rule matched)
  if (championCard !== null) {
    const { archetype: heuristicArchetype, champion_card: heuristicChampion } =
      heuristicClassify(championCard, primaryElement);

    if (heuristicArchetype !== null) {
      return {
        archetype: heuristicArchetype,
        champion_card: heuristicChampion,
        elements: primaryElement !== null ? [primaryElement] : [],
        confidence: 'heuristic',
      };
    }
  }

  // Phase 3: Unclassifiable
  return {
    archetype: null,
    champion_card: championCard,
    elements: primaryElement !== null ? [primaryElement] : [],
    confidence: 'unclassified',
  };
}
