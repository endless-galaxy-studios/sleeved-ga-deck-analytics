/**
 * Card type classifications used in Grand Archive.
 * Defined locally — this package has no dependency on @sleeved/lib.
 */
export type GaCardType = 'champion' | 'regalia' | 'action' | 'ally' | 'domain';

/**
 * Optional interface callers can provide to give the classifier authoritative
 * card-type and champion-level data from an external source (e.g. the Firestore
 * card database). When provided, the classifier uses this instead of heuristics
 * to identify champion cards and select the highest evolution form.
 */
export interface CardTypeResolver {
  /** Return the card type for the given card name, or null if unknown. */
  getType(cardName: string): GaCardType | null;
  /** Return the champion level for the given card name, or null if unknown/not a champion. */
  getLevel(cardName: string): number | null;
  /**
   * Return the raw array of card types from Firestore `cardTypes[]` for the given card name,
   * or null if the card is unknown. Used for type-count matching in archetype rules.
   * Examples: ['Ally'], ['Phantasia'], ['Champion'], ['Action']
   */
  getCardTypes(cardName: string): string[] | null;
}

/**
 * Options for classifyDeck().
 */
export interface ClassifyDeckOpts {
  /**
   * Optional resolver providing authoritative card-type and level data.
   * When omitted, the classifier falls back to heuristic champion detection.
   */
  cardTypes?: CardTypeResolver;
}

/**
 * Input type representing a Grand Archive deck split into its three zones.
 */
export interface DeckInput {
  /** Material deck cards (the champion and their equipment) */
  material: Array<{ name: string; quantity: number }>;
  /** Main deck cards */
  main: Array<{ name: string; quantity: number }>;
  /** Sideboard cards */
  sideboard: Array<{ name: string; quantity: number }>;
}

/**
 * Result of archetype classification for a deck.
 */
export interface ClassificationResult {
  /** Classified archetype name, or null if unclassifiable */
  archetype: string | null;
  /** The champion card identified as the primary champion (most frequent material card) */
  champion_card: string | null;
  /** Elements present in the deck (derived from champion card + element context) */
  elements: string[];
  /** Confidence level of the classification */
  confidence: 'exact' | 'heuristic' | 'unclassified';
  /** Names of archetype rules that matched (for exact matches) */
  matched_rules?: string[];
}

/**
 * Maps card names to their total weighted usage points across a population of decks.
 * Used by hipsterScore() to rank card popularity.
 * Card name → total weighted usage points
 */
export type CardUsageMap = Map<string, number>;
