/**
 * @sleeved/ga-deck-analytics
 *
 * Grand Archive deck analytics: archetype classification, deck similarity,
 * and hipster scoring.
 *
 * Licensed under AGPL-3.0-or-later.
 */

// Core functions
export { classifyDeck } from './classifier.js';
export { deckSimilarity, deckHash } from './similarity.js';
export { hipsterScore } from './hipster.js';

// Types
export type { DeckInput, ClassificationResult, CardUsageMap, GaCardType, CardTypeResolver, ClassifyDeckOpts } from './types.js';

// Archetype registry
export { CLASSIFIER_VERSION, ARCHETYPE_RULES } from './archetypes/index.js';
export type { ArchetypeRule } from './archetypes/index.js';
