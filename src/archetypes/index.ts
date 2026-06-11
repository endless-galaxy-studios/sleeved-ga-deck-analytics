/**
 * Archetype rule registry for Grand Archive deck classification.
 *
 * CLASSIFIER_VERSION is written to _meta.classifierVersion on every gold
 * decklist document by the pipeline. Bump this version whenever rules change
 * so past documents can be identified and re-classified if needed.
 *
 * Versioning scheme: MAJOR.MINOR.PATCH
 * - MAJOR: Rule additions that can reclassify previously-unclassified decks
 * - MINOR: Rule refinements (exclusions, priority changes)
 * - PATCH: Bug fixes to existing rules
 */
export const CLASSIFIER_VERSION = '2.0.0';

export { ARCHETYPE_RULES } from './rules.js';
export type { ArchetypeRule } from './rules.js';
