# @sleeved/ga-deck-analytics

Grand Archive TCG deck analytics library. Provides archetype classification, deck similarity scoring, and hipster scoring.

Part of the [Sleeved](https://sleeved.gg) deck building platform.

## License

AGPL-3.0-or-later — Copyright (C) 2026 Endless Galaxy Studios LLC

## Features

- **57 archetype rules** covering the full competitive meta (high-meta through lower-meta)
- **Combo gates** (`requireCombos`) — OR-of-ANDs matching for multi-card signature decks
- **Type-count constraints** (`requireTypes`) — minimum/maximum card-type thresholds with graceful degradation
- **Heuristic fallback** — champion card + element mapping for archetypes without explicit rules
- **Deck similarity** — weighted card overlap scoring (material 3x, main 1x, sideboard 2/3x)
- **Hipster scoring** — global-percentile originality measurement

## Install

```bash
npm install @sleeved/ga-deck-analytics
```

## API

### `classifyDeck(deck: DeckInput, opts?: ClassifyDeckOpts): ClassificationResult`

Classifies a deck into an archetype.

Classification order:
1. **Exact match** — checks rule definitions against required cards, excluded cards, combo gates, and type-count constraints
2. **Heuristic** — identifies champion card and element, maps to `"Element Champion"` pattern
3. **Unclassified** — returns `{ archetype: null, confidence: 'unclassified' }`

The optional `opts.cardTypes` parameter accepts a `CardTypeResolver` that enables `requireTypes` matching. Without it, type-count constraints are gracefully skipped.

### `deckSimilarity(a: DeckInput, b: DeckInput): number`

Returns a 0–100 float representing how similar two decks are. Identical decks return 100; completely disjoint decks return 0.

Weights: material = 3 pts/copy, main = 1 pt/copy, sideboard = 2/3 pt/copy.

### `deckHash(deck: DeckInput): string`

Returns a 64-character hex SHA-256 hash of the deck. Input-order-independent: cards are sorted before hashing.

### `hipsterScore(deck: DeckInput, usage: CardUsageMap): number`

Returns a 0–100 float measuring originality. 0 = fully meta; 100 = fully hipster. Cards absent from the usage map score 100.

### `CLASSIFIER_VERSION`

Exported string constant (`'2.0.0'`) tracking the current rule set version. Bump this when rule definitions change. Useful for stamping classified records so you know which version produced them.

## Types

```typescript
interface DeckInput {
  material: Array<{ name: string; quantity: number }>;
  main: Array<{ name: string; quantity: number }>;
  sideboard: Array<{ name: string; quantity: number }>;
}

interface ClassifyDeckOpts {
  cardTypes?: CardTypeResolver;
}

interface CardTypeResolver {
  getType(cardName: string): GaCardType | null;
  getLevel(cardName: string): number | null;
  getCardTypes(cardName: string): string[] | null;
}

interface ClassificationResult {
  archetype: string | null;
  champion_card: string | null;
  elements: string[];
  confidence: 'exact' | 'heuristic' | 'unclassified';
  matched_rules?: string[];
}

type CardUsageMap = Map<string, number>; // card name → total weighted usage points
```

## Archetype Rules

Rules are defined in `src/archetypes/rules.ts`. Each rule specifies:

- **`requiredCards`** — cards that must ALL be present (AND semantics)
- **`excludedCards`** — cards that must NOT be present (disambiguation)
- **`requiredElement`** — deck must include a Spirit of &lt;element&gt; in material
- **`requireTypes`** — type-count constraints (positive = minimum, negative = maximum)
- **`requireCombos`** — OR-of-ANDs combo gates (at least one combo must be fully present)
- **`priority`** — higher priority rules are tried first (100 = most specific, 50 = broad)

### Adding new rules

1. Source the rule from [Fractal of Insight](https://github.com/mDuo13/fractal-of-insight)'s `archetypes.py`
2. Transcribe card names verbatim — do not invent or guess names
3. Set priority based on specificity (see priority scale in `rules.ts`)
4. Bump `CLASSIFIER_VERSION` in `archetypes/index.ts`
5. Add a spot-check test in `tests/classifier.test.ts`

## Development

```bash
pnpm build   # TypeScript compile
pnpm test    # Vitest test suite
```

## Acknowledgments

The classification approach, similarity weighting, and hipster scoring methodology were informed by studying [Fractal of Insight](https://github.com/mDuo13/fractal-of-insight) (AGPL-3.0) by mDuo13. Archetype rule definitions are transcribed from FoI's `archetypes.py`. This package is an independent TypeScript reimplementation — no code was copied.
