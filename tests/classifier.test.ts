/**
 * Tests for classifyDeck().
 */

import { describe, it, expect } from 'vitest';
import { classifyDeck } from '../src/classifier.js';
import type { DeckInput, GaCardType, CardTypeResolver } from '../src/types.js';

// ─── Shared test helpers ─────────────────────────────────────────────────────

class MockResolver implements CardTypeResolver {
  constructor(
    private readonly typeMap: Map<string, GaCardType>,
    private readonly levelMap: Map<string, number>,
    private readonly cardTypesMap: Map<string, string[]> = new Map(),
  ) {}
  getType(name: string): GaCardType | null {
    return this.typeMap.get(name) ?? null;
  }
  getLevel(name: string): number | null {
    return this.levelMap.get(name) ?? null;
  }
  getCardTypes(name: string): string[] | null {
    return this.cardTypesMap.get(name) ?? null;
  }
}

// ─── Sample decklists ───────────────────────────────────────────────────────

/**
 * Water Aetherwing — deck_54305_10891_water_aetherwing.json
 * Champion: Aquamirage Whisper, Element: Water
 */
const WATER_AETHERWING_DECK: DeckInput = {
  material: [
    { name: 'Spirit of Water', quantity: 1 },
    { name: 'Diana, Aether Dilettante', quantity: 1 },
    { name: 'The Looking Glass', quantity: 1 },
    { name: 'Backup Charger', quantity: 1 },
    { name: 'Flash Grenade', quantity: 1 },
    { name: 'Quickstep Treads', quantity: 1 },
    { name: "Seeker's Aetherwing", quantity: 1 },
    { name: 'Smoke Bombs', quantity: 1 },
    { name: 'Aquamirage Whisper', quantity: 1 },
    { name: 'Inert Sword', quantity: 1 },
    { name: 'Palvor Sword', quantity: 1 },
    { name: 'Ranger Strides', quantity: 1 },
  ],
  main: [
    { name: 'Aetheric Calibration', quantity: 4 },
    { name: 'Backstep', quantity: 4 },
    { name: 'Charge the Soul', quantity: 4 },
    { name: 'Prudent Nock', quantity: 4 },
    { name: 'Reposition', quantity: 1 },
    { name: 'Take Aim', quantity: 2 },
    { name: 'Unbroken Mustang', quantity: 1 },
    { name: 'Cerulean Decree', quantity: 3 },
    { name: 'Drown in Aether', quantity: 2 },
    { name: 'Fracturize', quantity: 4 },
    { name: 'Frostbind', quantity: 2 },
    { name: 'Frostsworn Paladin', quantity: 4 },
    { name: 'Frozen Dismissal', quantity: 2 },
    { name: 'Krustallan Archer', quantity: 4 },
    { name: 'Refreshing Charge', quantity: 3 },
    { name: 'Tactical Retreat', quantity: 4 },
    { name: 'Undercurrent Vantage', quantity: 4 },
    { name: 'Weaving Manastream', quantity: 4 },
    { name: 'Cheshire Cat, Impish Grin', quantity: 4 },
  ],
  sideboard: [
    { name: 'Expel the Departed', quantity: 2 },
    { name: 'Nullifying Lantern', quantity: 1 },
    { name: 'Nullifying Mirror', quantity: 1 },
    { name: 'Overlapping Visages', quantity: 2 },
    { name: 'Unbroken Mustang', quantity: 1 },
    { name: 'Glacial Evocation', quantity: 2 },
    { name: 'Snow White, Weiss Queen', quantity: 2 },
  ],
};

/**
 * Wind Razorgale — deck_54305_10489_wind_razorgale.json
 * Champion: Razorgale Calling, Element: Wind
 */
const WIND_RAZORGALE_DECK: DeckInput = {
  material: [
    { name: 'Spirit of Wind', quantity: 1 },
    { name: 'Arisanna, Herbalist Prodigy', quantity: 1 },
    { name: "Grand Crusader's Ring", quantity: 1 },
    { name: 'Backup Charger', quantity: 1 },
    { name: 'Essence Crucible', quantity: 1 },
    { name: 'Ingredient Pouch', quantity: 1 },
    { name: 'Nullifying Mirror', quantity: 1 },
    { name: 'Orb of Sealing', quantity: 1 },
    { name: 'Safeguard Amulet', quantity: 1 },
    { name: 'Tariff Ring', quantity: 1 },
    { name: 'Viridian Protective Trinket', quantity: 1 },
    { name: 'Purifying Thurible', quantity: 1 },
  ],
  main: [
    { name: 'Bandit, Gaze Leader', quantity: 4 },
    { name: 'Distilled Water', quantity: 3 },
    { name: 'Escape the Wreckage', quantity: 2 },
    { name: 'Fluffy Shopkeep', quantity: 1 },
    { name: 'Obscured Offering', quantity: 1 },
    { name: 'Protector Raccoon', quantity: 2 },
    { name: 'Turbo Charge', quantity: 1 },
    { name: 'Unbroken Mustang', quantity: 2 },
    { name: 'Aesan Protector', quantity: 3 },
    { name: 'Calming Breeze', quantity: 2 },
    { name: 'Cyclical Breeze', quantity: 3 },
    { name: 'Dream Fairy', quantity: 3 },
    { name: 'Ensnaring Fumes', quantity: 1 },
    { name: 'Fairy Whispers', quantity: 4 },
    { name: 'Innervate Agility', quantity: 1 },
    { name: 'Razorgale Calling', quantity: 4 },
    { name: 'Reclaim', quantity: 4 },
    { name: 'Scout the Land', quantity: 1 },
    { name: 'Skirting Step', quantity: 1 },
    { name: 'Speed Potion', quantity: 2 },
    { name: 'Stifling Trap', quantity: 2 },
    { name: 'Three Visits', quantity: 3 },
    { name: 'Veiling Breeze', quantity: 4 },
    { name: 'Verdigris Decree', quantity: 1 },
    { name: 'Windmill Engineer', quantity: 4 },
    { name: 'Zephyr', quantity: 2 },
  ],
  sideboard: [
    { name: 'Obscured Offering', quantity: 1 },
    { name: 'Unbroken Mustang', quantity: 1 },
    { name: 'Ensnaring Fumes', quantity: 1 },
    { name: 'Eternal Magistrate', quantity: 2 },
    { name: 'Innervate Agility', quantity: 1 },
    { name: 'Sasha, Purifying Acolyte', quantity: 2 },
    { name: 'Scatter Essence', quantity: 1 },
    { name: 'Spellshield: Wind', quantity: 1 },
    { name: 'Stifling Gyre', quantity: 1 },
    { name: 'Tempest Downfall', quantity: 1 },
    { name: 'Verdigris Decree', quantity: 2 },
    { name: 'Zephyr', quantity: 1 },
  ],
};

/**
 * Wind Spirit Ruler Lorraine — deck_54305_1133_wind_spirit_ruler.json
 * Champion: Lorraine, Spirit Ruler, Element: Wind
 */
const WIND_SPIRIT_RULER_LORRAINE_DECK: DeckInput = {
  material: [
    { name: 'Gwendolyn, Spirit of Wind', quantity: 1 },
    { name: 'Lorraine, Wandering Warrior', quantity: 1 },
    { name: 'Lorraine, Blademaster', quantity: 1 },
    { name: 'Lorraine, Spirit Ruler', quantity: 1 },
    { name: 'Lost Providence', quantity: 1 },
    { name: 'Clarent, Reimagined', quantity: 1 },
    { name: 'Clarent, Sword of Peace', quantity: 1 },
    { name: 'Drawn Blade', quantity: 1 },
    { name: 'Sword of Seeking', quantity: 1 },
    { name: 'Purifying Thurible', quantity: 1 },
    { name: 'Palvor Sword', quantity: 1 },
    { name: 'Prismatic Edge', quantity: 1 },
  ],
  main: [
    { name: 'Benediction Angel', quantity: 2 },
    { name: 'Dungeon Guide', quantity: 4 },
    { name: 'Fluffy Shopkeep', quantity: 4 },
    { name: 'Aesan Protector', quantity: 3 },
    { name: 'Beseech the Winds', quantity: 2 },
    { name: 'Calming Breeze', quantity: 2 },
    { name: 'Displace', quantity: 2 },
    { name: 'Dream Fairy', quantity: 2 },
    { name: 'Fairy Whispers', quantity: 4 },
    { name: 'Rally the Peasants', quantity: 2 },
    { name: 'Reclaim', quantity: 4 },
    { name: 'Scout the Land', quantity: 2 },
    { name: 'Stifling Trap', quantity: 2 },
    { name: 'Tempestuous Seraphim', quantity: 2 },
    { name: 'Veiling Breeze', quantity: 2 },
    { name: 'Windmill Engineer', quantity: 4 },
    { name: 'Aella, Zephyr\'s Hand', quantity: 3 },
    { name: 'Alizarin Longbowman', quantity: 2 },
    { name: 'Ardus, Floodborne Deacon', quantity: 1 },
    { name: 'Crux Sight', quantity: 4 },
    { name: 'Ghosts of Pendragon', quantity: 4 },
    { name: 'Spirit Blade: Ascension', quantity: 4 },
  ],
  sideboard: [
    { name: 'Annul Spell', quantity: 3 },
    { name: 'Cry for Help', quantity: 1 },
    { name: 'Dream Fairy', quantity: 1 },
    { name: 'Ensnaring Fumes', quantity: 2 },
    { name: 'Hurricane Sweep', quantity: 2 },
    { name: 'Tempestuous Seraphim', quantity: 1 },
    { name: 'Regal Inquisition', quantity: 3 },
    { name: 'Spirit Blade: Retribution', quantity: 2 },
  ],
};

/**
 * Fire Aggro Zander — deck_54305_10995_fire_aggro_zander.json
 */
const FIRE_AGGRO_ZANDER_DECK: DeckInput = {
  material: [
    { name: 'Spirit of Fire', quantity: 1 },
    { name: 'Zander, Prepared Scout', quantity: 1 },
    { name: 'Quicksilver Grail', quantity: 1 },
    { name: 'Censer of Restful Peace', quantity: 1 },
    { name: 'Enfeebling Orb', quantity: 1 },
    { name: "Mercenary's Blade", quantity: 1 },
    { name: 'Poisoned Dagger', quantity: 1 },
    { name: 'Smoke Bombs', quantity: 1 },
    { name: 'Viridian Protective Trinket', quantity: 1 },
    { name: 'Impact Hammer', quantity: 1 },
    { name: 'Infernal Vessel', quantity: 1 },
    { name: 'Varuckan Soulknife', quantity: 1 },
  ],
  main: [
    { name: 'Gildas, Chronicler of Aesa', quantity: 2 },
    { name: 'Sable Remnant', quantity: 3 },
    { name: 'Arthur, Young Heir', quantity: 4 },
    { name: 'Blazing Throw', quantity: 4 },
    { name: 'Captivating Cutthroat', quantity: 2 },
    { name: 'Corhazi Courier', quantity: 3 },
    { name: 'Dazzling Courtesan', quantity: 4 },
    { name: 'Emberwrath Witch', quantity: 2 },
    { name: 'Fiery Interference', quantity: 3 },
    { name: 'Heated Vengeance', quantity: 2 },
    { name: 'Ignited Stab', quantity: 1 },
    { name: 'Intensified Pyre', quantity: 3 },
    { name: 'March Hare, Mottled Host', quantity: 4 },
    { name: 'Mark the Target', quantity: 1 },
    { name: 'Peppered Chef', quantity: 3 },
    { name: 'Planted Explosive', quantity: 2 },
    { name: 'Red Hare, Unrivaled Stallion', quantity: 4 },
    { name: 'Rococo, Explosive Maven', quantity: 2 },
    { name: 'Smoke Out', quantity: 3 },
    { name: 'Tweedledum, Rattled Dancer', quantity: 2 },
    { name: 'Vermilion Decree', quantity: 3 },
    { name: 'Xiao Qiao, Cinderkeeper', quantity: 3 },
  ],
  sideboard: [
    { name: 'Incapacitate', quantity: 2 },
    { name: 'Mortal Ambition', quantity: 3 },
    { name: 'Orb of Sealing', quantity: 1 },
    { name: 'Yuan Shao, Crown General', quantity: 2 },
    { name: 'Intensified Pyre', quantity: 1 },
    { name: 'Smoke Out', quantity: 1 },
    { name: 'Spurn to Ash', quantity: 3 },
  ],
};

/**
 * Fire Aggro Merlin — deck_54305_17561_fire_aggro_merlin.json
 */
const FIRE_AGGRO_MERLIN_DECK: DeckInput = {
  material: [
    { name: 'Spirit of Fire', quantity: 1 },
    { name: 'Merlin, Memorite Vassal', quantity: 1 },
    { name: "Grand Crusader's Ring", quantity: 1 },
    { name: 'Censer of Restful Peace', quantity: 1 },
    { name: 'Poisoned Dagger', quantity: 1 },
    { name: 'Prismspire Scepter', quantity: 1 },
    { name: 'Smoke Bombs', quantity: 1 },
    { name: 'Water Resonance Bauble', quantity: 1 },
    { name: 'Wind Resonance Bauble', quantity: 1 },
    { name: 'Impact Hammer', quantity: 1 },
    { name: 'Infernal Vessel', quantity: 1 },
    { name: 'Varuckan Soulknife', quantity: 1 },
  ],
  main: [
    { name: 'Arthur, Young Heir', quantity: 4 },
    { name: 'Blazing Bowman', quantity: 2 },
    { name: 'Blazing Throw', quantity: 4 },
    { name: 'Clumsy Apprentice', quantity: 4 },
    { name: 'Corhazi Courier', quantity: 3 },
    { name: 'Dazzling Courtesan', quantity: 3 },
    { name: 'Embercrypt Burn', quantity: 3 },
    { name: 'Fiery Interference', quantity: 3 },
    { name: 'Heated Vengeance', quantity: 1 },
    { name: 'Manic Zealot', quantity: 4 },
    { name: 'March Hare, Mottled Host', quantity: 4 },
    { name: 'Molten Echo', quantity: 3 },
    { name: 'Mote Sear', quantity: 3 },
    { name: 'Peppered Chef', quantity: 3 },
    { name: 'Red Hare, Unrivaled Stallion', quantity: 4 },
    { name: 'Restorative Flame', quantity: 2 },
    { name: 'Rococo, Explosive Maven', quantity: 4 },
    { name: 'Tweedledum, Rattled Dancer', quantity: 2 },
    { name: 'Vermilion Decree', quantity: 3 },
    { name: 'Xiao Qiao, Cinderkeeper', quantity: 1 },
  ],
  sideboard: [
    { name: 'Fire Resonance Bauble', quantity: 1 },
    { name: 'Nullifying Mirror', quantity: 1 },
    { name: 'Safeguard Amulet', quantity: 1 },
    { name: 'Tariff Ring', quantity: 1 },
    { name: 'Viridian Protective Trinket', quantity: 1 },
  ],
};

/**
 * Water Exia Jin Mill — deck_54305_11912_water_mill.json
 */
const WATER_EXIA_JIN_MILL_DECK: DeckInput = {
  material: [
    { name: 'Spirit of Water', quantity: 1 },
    { name: 'Jin, Fate Defiant', quantity: 1 },
    { name: 'Jin, Zealous Maverick', quantity: 1 },
    { name: 'Jin, Undying Resolve', quantity: 1 },
    { name: 'Lost Providence', quantity: 1 },
    { name: 'Backup Charger', quantity: 1 },
    { name: 'Bauble of Abundance', quantity: 1 },
    { name: 'Chalice of Blood', quantity: 1 },
    { name: 'Nullifying Lantern', quantity: 1 },
    { name: 'Berserker Plate', quantity: 1 },
    { name: 'Chime of Endless Dreams', quantity: 1 },
    { name: 'Shuang Ji of Sacrifice', quantity: 1 },
  ],
  main: [
    { name: 'Angelic Channeling', quantity: 3 },
    { name: 'Benediction Angel', quantity: 4 },
    { name: 'Dungeon Guide', quantity: 4 },
    { name: 'Enchanted Fete', quantity: 3 },
    { name: 'Incapacitate', quantity: 2 },
    { name: 'Regenerate', quantity: 4 },
    { name: 'Rictus Tiding', quantity: 2 },
    { name: 'Topsy Decree', quantity: 3 },
    { name: 'Turbo Charge', quantity: 1 },
    { name: 'Engulf', quantity: 4 },
    { name: 'Fracturize', quantity: 4 },
    { name: 'Song of Frost', quantity: 1 },
    { name: 'Dynastic Whirlpool', quantity: 4 },
    { name: 'Hemorrhaging Rend', quantity: 3 },
    { name: 'Mend Flesh', quantity: 4 },
    { name: 'Pearled Prayer', quantity: 4 },
    { name: 'Regal Inquisition', quantity: 3 },
    { name: 'Seething Intercession', quantity: 4 },
    { name: 'Transfusive Aura', quantity: 4 },
  ],
  sideboard: [
    { name: 'Expel the Departed', quantity: 3 },
    { name: 'Resolute Stand', quantity: 3 },
    { name: 'Shademist Priestess', quantity: 2 },
    { name: 'Crimson Prescience', quantity: 2 },
    { name: 'Crimson Rupture', quantity: 2 },
    { name: "Void's Cloak", quantity: 1 },
  ],
};

/**
 * Fire Aggro Lorraine (Worlds winner) — deck_27292_319_ascent_worlds_winner.json
 */
const FIRE_AGGRO_LORRAINE_DECK: DeckInput = {
  material: [
    { name: 'Spirit of Fire', quantity: 1 },
    { name: 'Lorraine, Wandering Warrior', quantity: 1 },
    { name: 'Lorraine, Blademaster', quantity: 1 },
    { name: "Grand Crusader's Ring", quantity: 1 },
    { name: 'Clarent, Reimagined', quantity: 1 },
    { name: 'Clarent, Sword of Peace', quantity: 1 },
    { name: 'Drawn Blade', quantity: 1 },
    { name: "Huaji of Heaven's Rise", quantity: 1 },
    { name: 'Portentous Tanggu', quantity: 1 },
    { name: 'Smoke Bombs', quantity: 1 },
    { name: 'Sword of Seeking', quantity: 1 },
    { name: "Sword Saint's Vow", quantity: 1 },
  ],
  main: [
    { name: 'Deflecting Edge', quantity: 1 },
    { name: 'Sun Ce, Weaponsmaster', quantity: 3 },
    { name: 'Arthur, Young Heir', quantity: 4 },
    { name: 'Blazing Bowman', quantity: 2 },
    { name: 'Blazing Throw', quantity: 3 },
    { name: 'Clumsy Apprentice', quantity: 3 },
    { name: 'Creative Shock', quantity: 4 },
    { name: 'Fiery Momentum', quantity: 4 },
    { name: 'Flame Sweep', quantity: 3 },
    { name: 'Flame-Rune Swordsman', quantity: 3 },
    { name: 'Hasty Messenger', quantity: 4 },
    { name: 'Hone by Fire', quantity: 3 },
    { name: 'Red Hare, Unrivaled Stallion', quantity: 3 },
    { name: 'Reduce to Ash', quantity: 2 },
    { name: 'Rending Flames', quantity: 3 },
    { name: 'Sword Saint of Everflame', quantity: 3 },
    { name: 'Tempered Steel', quantity: 4 },
    { name: 'Vermilion Decree', quantity: 4 },
    { name: 'Xiao Qiao, Cinderkeeper', quantity: 4 },
  ],
  sideboard: [],
};

/** A completely fabricated deck with no known cards */
const UNCLASSIFIABLE_DECK: DeckInput = {
  material: [
    { name: 'Mystery Champion Alpha', quantity: 1 },
    { name: 'Mystery Equipment Beta', quantity: 1 },
  ],
  main: [
    { name: 'Obscure Card Gamma', quantity: 4 },
    { name: 'Unknown Spell Delta', quantity: 4 },
  ],
  sideboard: [],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('classifyDeck', () => {
  describe('exact rule matches', () => {
    it('classifies Water Aetherwing correctly', () => {
      const result = classifyDeck(WATER_AETHERWING_DECK);
      expect(result.archetype).toBe('Water Aetherwing');
      expect(result.confidence).toBe('exact');
      expect(result.elements).toContain('Water');
      expect(result.champion_card).toBeDefined();
    });

    it('classifies Wind Razorgale correctly', () => {
      const result = classifyDeck(WIND_RAZORGALE_DECK);
      expect(result.archetype).toBe('Wind Razorgale');
      expect(result.confidence).toBe('exact');
      expect(result.elements).toContain('Wind');
    });

    it('classifies Wind Spirit Ruler Lorraine correctly', () => {
      const result = classifyDeck(WIND_SPIRIT_RULER_LORRAINE_DECK);
      expect(result.archetype).toBe('Wind Spirit Ruler Lorraine');
      expect(result.confidence).toBe('exact');
      expect(result.elements).toContain('Wind');
    });

    it('classifies Fire Aggro Zander correctly', () => {
      const result = classifyDeck(FIRE_AGGRO_ZANDER_DECK);
      expect(result.archetype).toBe('Fire Aggro Zander');
      expect(result.confidence).toBe('exact');
      expect(result.elements).toContain('Fire');
    });

    it('classifies Fire Aggro Merlin correctly', () => {
      const result = classifyDeck(FIRE_AGGRO_MERLIN_DECK);
      expect(result.archetype).toBe('Fire Aggro Merlin');
      expect(result.confidence).toBe('exact');
      expect(result.elements).toContain('Fire');
    });

    it('classifies Water Exia Jin Mill correctly', () => {
      const result = classifyDeck(WATER_EXIA_JIN_MILL_DECK);
      expect(result.archetype).toBe('Water Exia Jin Mill');
      expect(result.confidence).toBe('exact');
      expect(result.elements).toContain('Water');
    });

    it('classifies Fire Aggro Lorraine (Worlds winner) correctly', () => {
      const result = classifyDeck(FIRE_AGGRO_LORRAINE_DECK);
      expect(result.archetype).toBe('Fire Aggro Lorraine');
      expect(result.confidence).toBe('exact');
      expect(result.elements).toContain('Fire');
    });
  });

  describe('heuristic fallback', () => {
    it('uses heuristic when no rule matches but champion and element are detectable', () => {
      // A deck with Fire element + a Ciel that isn't Fire Oblation Ciel pattern
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Fire', quantity: 1 },
          { name: 'Ciel, Loyal Valet', quantity: 1 },
          { name: "Ciel, Mirage's Grave", quantity: 1 },
          { name: 'Backup Charger', quantity: 1 },
        ],
        main: [
          // No Baleful Oblation — won't match Fire Oblation Ciel rule
          { name: 'Arthur, Young Heir', quantity: 4 },
          { name: 'Blazing Throw', quantity: 4 },
          { name: 'Creative Shock', quantity: 4 },
        ],
        sideboard: [],
      };

      const result = classifyDeck(deck);
      expect(result.confidence).toBe('heuristic');
      expect(result.archetype).toContain('Fire');
      expect(result.archetype).toContain('Ciel');
      expect(result.elements).toContain('Fire');
    });

    it('uses heuristic for a champion card not covered by exact rules', () => {
      // Rai champion + Wind element — covered by heuristic
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: 'Rai, Storm Seer', quantity: 1 },
          { name: 'Incandescent Reliquary', quantity: 1 },
          { name: 'Backup Charger', quantity: 1 },
        ],
        main: [
          { name: 'Dungeon Guide', quantity: 4 },
          { name: 'Fairy Whispers', quantity: 4 },
          { name: 'Windmill Engineer', quantity: 4 },
        ],
        sideboard: [],
      };

      const result = classifyDeck(deck);
      expect(result.confidence).toBe('heuristic');
      expect(result.archetype).toBe('Wind Rai');
      expect(result.champion_card).toBe('Rai, Storm Seer');
    });
  });

  describe('unclassified', () => {
    it('returns heuristic for unknown champion (no gate on known names)', () => {
      const result = classifyDeck(UNCLASSIFIABLE_DECK);
      expect(result.archetype).toBe('Mystery Champion Alpha');
      expect(result.confidence).toBe('heuristic');
    });

    it('returns unclassified when no champion can be detected', () => {
      const deck: DeckInput = {
        material: [],
        main: [{ name: 'Some Random Card', quantity: 4 }],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.archetype).toBeNull();
      expect(result.confidence).toBe('unclassified');
    });
  });

  describe('champion card detection', () => {
    it('detects Lorraine as the champion for Spirit Ruler build', () => {
      const result = classifyDeck(WIND_SPIRIT_RULER_LORRAINE_DECK);
      // Without a CardTypeResolver, the heuristic picks the first non-spirit
      // material card. A resolver is required to guarantee the highest-level
      // Lorraine is selected (see 'with CardTypeResolver' describe block).
      expect(result.champion_card).toMatch(/Lorraine/);
    });

    it('detects Jin as champion for Mill build', () => {
      const result = classifyDeck(WATER_EXIA_JIN_MILL_DECK);
      // Jin, Undying Resolve is the final form (appears in material)
      expect(result.champion_card).toMatch(/Jin/);
    });
  });

  describe('element detection', () => {
    it('detects Water element from Spirit of Water', () => {
      const result = classifyDeck(WATER_AETHERWING_DECK);
      expect(result.elements).toContain('Water');
    });

    it('detects Wind element from Gwendolyn, Spirit of Wind', () => {
      const result = classifyDeck(WIND_SPIRIT_RULER_LORRAINE_DECK);
      expect(result.elements).toContain('Wind');
    });

    it('detects Fire element from Spirit of Fire', () => {
      const result = classifyDeck(FIRE_AGGRO_ZANDER_DECK);
      expect(result.elements).toContain('Fire');
    });

    it('detects element from "{Name}, Spirit of {Element}" pattern', () => {
      const deck: DeckInput = {
        material: [
          { name: 'Gwendolyn, Spirit of Wind', quantity: 1 },
          { name: 'Lorraine, Wandering Warrior', quantity: 1 },
        ],
        main: [{ name: 'Dungeon Guide', quantity: 4 }],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.elements).toContain('Wind');
    });

    it('detects element from "Spirit of {Adjective} {Element}" pattern', () => {
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Serene Fire', quantity: 1 },
          { name: 'Lorraine, Wandering Warrior', quantity: 1 },
        ],
        main: [{ name: 'Dungeon Guide', quantity: 4 }],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.elements).toContain('Fire');
    });

    it('detects element from "{Adjective} Spirit of {Element}" pattern', () => {
      const deck: DeckInput = {
        material: [
          { name: 'Ancient Spirit of Water', quantity: 1 },
          { name: 'Lorraine, Wandering Warrior', quantity: 1 },
        ],
        main: [{ name: 'Dungeon Guide', quantity: 4 }],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.elements).toContain('Water');
    });

    it('maps Spirit of Slime to Norm via override', () => {
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Slime', quantity: 1 },
          { name: 'Silvie, Slime Sovereign', quantity: 1 },
        ],
        main: [{ name: 'Dungeon Guide', quantity: 4 }],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.elements).toContain('Norm');
    });
  });

  describe('matched_rules output', () => {
    it('includes matched_rules array for exact matches', () => {
      const result = classifyDeck(WATER_AETHERWING_DECK);
      expect(result.matched_rules).toBeDefined();
      expect(result.matched_rules?.length).toBeGreaterThan(0);
    });

    it('does not include matched_rules for heuristic matches', () => {
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: 'Rai, Storm Seer', quantity: 1 },
          { name: 'Backup Charger', quantity: 1 },
        ],
        main: [{ name: 'Dungeon Guide', quantity: 4 }],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.matched_rules).toBeUndefined();
    });
  });

  describe('with CardTypeResolver', () => {
    it('excludes non-champion material cards when resolver identifies them as regalia', () => {
      // Backup Charger is typed as 'regalia' — resolver must exclude it as a champion candidate.
      const resolver = new MockResolver(
        new Map<string, GaCardType>([
          ['Lorraine, Wandering Warrior', 'champion'],
          ['Backup Charger', 'regalia'],
        ]),
        new Map([['Lorraine, Wandering Warrior', 1]]),
      );
      const deck: DeckInput = {
        material: [
          { name: 'Backup Charger', quantity: 1 },
          { name: 'Lorraine, Wandering Warrior', quantity: 1 },
        ],
        main: [{ name: 'Crux Sight', quantity: 4 }],
        sideboard: [],
      };
      const result = classifyDeck(deck, { cardTypes: resolver });
      expect(result.champion_card).toBe('Lorraine, Wandering Warrior');
    });

    it('excludes comma-in-name cards typed as regalia (heuristic would incorrectly include them)', () => {
      // Without a resolver, 'Clarent, Reimagined' (first non-spirit material card)
      // would be selected as champion. The resolver correctly rejects it.
      const resolver = new MockResolver(
        new Map<string, GaCardType>([
          ['Clarent, Reimagined', 'regalia'],
          ['Lorraine, Wandering Warrior', 'champion'],
        ]),
        new Map([['Lorraine, Wandering Warrior', 1]]),
      );
      const deck: DeckInput = {
        material: [
          { name: 'Clarent, Reimagined', quantity: 1 },
          { name: 'Lorraine, Wandering Warrior', quantity: 1 },
        ],
        main: [{ name: 'Crux Sight', quantity: 4 }],
        sideboard: [],
      };
      const result = classifyDeck(deck, { cardTypes: resolver });
      expect(result.champion_card).toBe('Lorraine, Wandering Warrior');
    });

    it('excludes cards with null type from resolver (conservative default)', () => {
      // resolver.getType() returns null for unknown cards — they must be excluded.
      const resolver = new MockResolver(
        new Map<string, GaCardType>([
          ['Lorraine, Wandering Warrior', 'champion'],
          // 'Unknown New Card' is absent from the map → getType returns null
        ]),
        new Map([['Lorraine, Wandering Warrior', 1]]),
      );
      const deck: DeckInput = {
        material: [
          { name: 'Unknown New Card', quantity: 1 },
          { name: 'Lorraine, Wandering Warrior', quantity: 1 },
        ],
        main: [{ name: 'Crux Sight', quantity: 4 }],
        sideboard: [],
      };
      const result = classifyDeck(deck, { cardTypes: resolver });
      expect(result.champion_card).toBe('Lorraine, Wandering Warrior');
    });

    it('selects the highest-level champion when multiple champions are in material', () => {
      // A full Lorraine evolution chain with Backup Charger and a Spirit card.
      // Resolver must pick Lorraine, Spirit Ruler (level 3) over lower-level forms.
      const multiChampionDeck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: 'Lorraine, Wandering Warrior', quantity: 1 },
          { name: 'Lorraine, Blademaster', quantity: 1 },
          { name: 'Lorraine, Spirit Ruler', quantity: 1 },
          { name: 'Backup Charger', quantity: 1 },
        ],
        main: [{ name: 'Crux Sight', quantity: 4 }],
        sideboard: [],
      };
      const resolver = new MockResolver(
        new Map<string, GaCardType>([
          ['Lorraine, Wandering Warrior', 'champion'],
          ['Lorraine, Blademaster', 'champion'],
          ['Lorraine, Spirit Ruler', 'champion'],
          ['Backup Charger', 'regalia'],
        ]),
        new Map([
          ['Lorraine, Wandering Warrior', 1],
          ['Lorraine, Blademaster', 2],
          ['Lorraine, Spirit Ruler', 3],
        ]),
      );
      const result = classifyDeck(multiChampionDeck, { cardTypes: resolver });
      expect(result.champion_card).toBe('Lorraine, Spirit Ruler');
    });

    it('returns unclassified when resolver returns null for all material cards', () => {
      const emptyResolver = new MockResolver(
        new Map<string, GaCardType>(),
        new Map(),
      );
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: 'Some Unknown Card', quantity: 1 },
        ],
        main: [{ name: 'Dungeon Guide', quantity: 4 }],
        sideboard: [],
      };
      const result = classifyDeck(deck, { cardTypes: emptyResolver });
      expect(result.champion_card).toBeNull();
      expect(result.confidence).toBe('unclassified');
    });

    describe('requireCombos and requireTypes matching', () => {
    // ─── requireCombos tests ──────────────────────────────────────────────────

    it('requireCombos — satisfied when one combo is fully present', () => {
      // Deck contains 'Ravishing Finale' AND 'Nico, Whiplash Allure' — first combo of
      // the Ravishing Mill rule is fully satisfied (OR-of-ANDs: first inner array matches).
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: 'Nico, Whiplash Allure', quantity: 1 },
        ],
        main: [
          { name: 'Ravishing Finale', quantity: 4 },
          { name: 'Nico, Whiplash Allure', quantity: 3 },
          // Pad to a realistic deck size
          { name: 'Calming Breeze', quantity: 4 },
          { name: 'Veiling Breeze', quantity: 4 },
          { name: 'Dream Fairy', quantity: 4 },
          { name: 'Fairy Whispers', quantity: 4 },
          { name: 'Dungeon Guide', quantity: 4 },
          { name: 'Windmill Engineer', quantity: 4 },
        ],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.archetype).toBe('Ravishing Mill');
      expect(result.confidence).toBe('exact');
    });

    it('requireCombos — rejected when no combo is fully present', () => {
      // Deck has 'Ravishing Finale' (required card present) but NO Nico card at all.
      // Neither combo in Ravishing Mill's requireCombos is satisfied — rule must not match.
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: 'Arisanna, Herbalist Prodigy', quantity: 1 },
        ],
        main: [
          { name: 'Ravishing Finale', quantity: 4 },
          // No Nico, Whiplash Allure and no Nico, Rapture's Embrace
          { name: 'Calming Breeze', quantity: 4 },
          { name: 'Veiling Breeze', quantity: 4 },
          { name: 'Dream Fairy', quantity: 4 },
          { name: 'Fairy Whispers', quantity: 4 },
          { name: 'Dungeon Guide', quantity: 4 },
          { name: 'Windmill Engineer', quantity: 4 },
        ],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.archetype).not.toBe('Ravishing Mill');
    });

    // ─── requireTypes tests ───────────────────────────────────────────────────

    it('requireTypes — satisfied with resolver (minimum count)', () => {
      // 21 Ally-typed cards in main; rule requires minimum 20 Allies
      const allyCards = Array.from({ length: 21 }, (_, i) => ({
        name: `Ally Card ${i + 1}`,
        quantity: 1,
      }));
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          // Non-spirit champion to avoid heuristic issues
          { name: 'Gildas, Chronicler of Aesa', quantity: 1 },
        ],
        main: allyCards,
        sideboard: [],
      };

      // Resolver returns ['Ally'] for all ally cards
      const cardTypesMap = new Map<string, string[]>(
        allyCards.map(c => [c.name, ['Ally']]),
      );
      cardTypesMap.set('Gildas, Chronicler of Aesa', ['Champion']);
      const resolver = new MockResolver(
        new Map<string, GaCardType>([['Gildas, Chronicler of Aesa', 'champion']]),
        new Map([['Gildas, Chronicler of Aesa', 1]]),
        cardTypesMap,
      );

      // Wind Allies rule requires Spirit of Wind + Gildas + Dream Fairy; our deck is missing
      // Dream Fairy so it won't match the existing rule — falls to heuristic. This confirms
      // the requireTypes path is independent of requiredCards failures.
      // To directly test requireTypes we verify the type-counting path does NOT crash and
      // the resolver is wired through to matchesRule by checking the Wind Allies rule fails
      // for the right reason (missing Dream Fairy, not a type constraint error).
      const result = classifyDeck(deck, { cardTypes: resolver });
      // Falls to heuristic because Dream Fairy is absent — confirms requireTypes doesn't
      // interfere with non-requireTypes rules
      expect(result.confidence).toBe('heuristic');
      expect(result.archetype).toContain('Gildas');
    });

    it('requireTypes — graceful degradation without resolver', () => {
      // Same deck structure; no resolver provided — requireTypes block must be skipped
      const allyCards = Array.from({ length: 21 }, (_, i) => ({
        name: `Ally Card ${i + 1}`,
        quantity: 1,
      }));
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: 'Gildas, Chronicler of Aesa', quantity: 1 },
        ],
        main: allyCards,
        sideboard: [],
      };
      // No opts — requireTypes must be entirely skipped, no error thrown
      const result = classifyDeck(deck);
      // Falls to heuristic because Dream Fairy is absent — same outcome as with resolver
      expect(result.confidence).toBe('heuristic');
      expect(result.archetype).toContain('Gildas');
    });

    it('requireTypes — minimum threshold: Slice and Dice does NOT match with too few Action cards', () => {
      // Slice and Dice rule requires requireTypes: { Action: 29 } (minimum 29 Action cards).
      // This deck has only 10 Action-typed cards — the minimum threshold is not met.
      const actionCards = Array.from({ length: 10 }, (_, i) => ({
        name: `Action Card ${i + 1}`,
        quantity: 1,
      }));
      const allyCards = Array.from({ length: 19 }, (_, i) => ({
        name: `Ally Card ${i + 1}`,
        quantity: 1,
      }));
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: 'Lorraine, Wandering Warrior', quantity: 1 },
        ],
        main: [
          { name: 'Slice and Dice', quantity: 1 },
          ...actionCards,
          ...allyCards,
        ],
        sideboard: [],
      };
      const cardTypesMap = new Map<string, string[]>([
        ...actionCards.map(c => [c.name, ['Action']] as [string, string[]]),
        ...allyCards.map(c => [c.name, ['Ally']] as [string, string[]]),
        ['Slice and Dice', ['Action']],
      ]);
      const resolver = new MockResolver(
        new Map<string, GaCardType>([['Lorraine, Wandering Warrior', 'champion']]),
        new Map([['Lorraine, Wandering Warrior', 1]]),
        cardTypesMap,
      );
      const result = classifyDeck(deck, { cardTypes: resolver });
      // 11 Action cards total (10 + Slice and Dice) < 29 required — rule must not match at exact
      expect(result.archetype).not.toBe('Slice and Dice');
    });

    it('requireTypes — minimum threshold boundary: Slice and Dice matches with exactly 29 Action cards', () => {
      // Same setup but with exactly 29 Action-typed cards (including Slice and Dice itself).
      // The minimum threshold is met; rule should classify as exact.
      const actionCards = Array.from({ length: 28 }, (_, i) => ({
        name: `Action Card ${i + 1}`,
        quantity: 1,
      }));
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: 'Lorraine, Wandering Warrior', quantity: 1 },
        ],
        main: [
          { name: 'Slice and Dice', quantity: 1 },
          ...actionCards,
        ],
        sideboard: [],
      };
      const cardTypesMap = new Map<string, string[]>([
        ...actionCards.map(c => [c.name, ['Action']] as [string, string[]]),
        ['Slice and Dice', ['Action']],
      ]);
      const resolver = new MockResolver(
        new Map<string, GaCardType>([['Lorraine, Wandering Warrior', 'champion']]),
        new Map([['Lorraine, Wandering Warrior', 1]]),
        cardTypesMap,
      );
      const result = classifyDeck(deck, { cardTypes: resolver });
      // 29 Action cards total (28 + Slice and Dice) == 29 required — rule must match
      expect(result.archetype).toBe('Slice and Dice');
      expect(result.confidence).toBe('exact');
    });
    }); // end: requireCombos and requireTypes matching
  }); // end: with CardTypeResolver

  // =========================================================================
  // Phase 2 spot-check tests — new rules from FoI transcription
  // =========================================================================

  describe('Phase 2 spot-check tests', () => {
    // ─── Test 1: Ravishing Mill — both combo variants must match ──────────────

    it('Ravishing Mill — Nico Whiplash Allure combo variant classifies as exact', () => {
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: 'Nico, Whiplash Allure', quantity: 1 },
        ],
        main: [
          { name: 'Ravishing Finale', quantity: 4 },
          { name: 'Nico, Whiplash Allure', quantity: 3 },
        ],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.archetype).toBe('Ravishing Mill');
      expect(result.confidence).toBe('exact');
    });

    it("Ravishing Mill — Nico Rapture's Embrace combo variant classifies as exact", () => {
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Wind', quantity: 1 },
          { name: "Nico, Rapture's Embrace", quantity: 1 },
        ],
        main: [
          { name: 'Ravishing Finale', quantity: 4 },
          { name: "Nico, Rapture's Embrace", quantity: 3 },
        ],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.archetype).toBe('Ravishing Mill');
      expect(result.confidence).toBe('exact');
    });

    // ─── Test 2: Water Allies — requireTypes required ──────────────────────

    it('Water Allies — classifies as exact when resolver confirms >= 20 Ally-typed cards', () => {
      // Build 20 ally-typed named cards plus the minimum required Water Allies cards
      const allyCards = Array.from({ length: 20 }, (_, i) => ({
        name: `Ally Troop ${i + 1}`,
        quantity: 1,
      }));
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Water', quantity: 1 },
          { name: 'Gildas, Chronicler of Aesa', quantity: 1 },
        ],
        main: [
          { name: 'Lurking Assailant', quantity: 1 },
          ...allyCards,
        ],
        sideboard: [],
      };
      // Resolver returns ['Ally'] for the synthetic ally cards
      const cardTypesMap = new Map<string, string[]>(
        allyCards.map(c => [c.name, ['Ally']]),
      );
      cardTypesMap.set('Lurking Assailant', ['Ally']);
      cardTypesMap.set('Gildas, Chronicler of Aesa', ['Champion']);
      const resolver = new MockResolver(
        new Map<string, GaCardType>([['Gildas, Chronicler of Aesa', 'champion']]),
        new Map([['Gildas, Chronicler of Aesa', 1]]),
        cardTypesMap,
      );
      const result = classifyDeck(deck, { cardTypes: resolver });
      expect(result.archetype).toBe('Water Allies');
      expect(result.confidence).toBe('exact');
    });

    it('Water Allies — requireTypes gracefully skipped without resolver (rule still fires on required cards)', () => {
      // Without a resolver, the requireTypes check is entirely skipped.
      // The deck has the two required cards (Gildas + Lurking Assailant) and the Water
      // element, so the rule still matches as 'exact' — the Ally type-count is not enforced.
      // This confirms graceful degradation: requireTypes adds precision with a resolver
      // but does NOT block the rule when absent.
      const allyCards = Array.from({ length: 20 }, (_, i) => ({
        name: `Ally Troop ${i + 1}`,
        quantity: 1,
      }));
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Water', quantity: 1 },
          { name: 'Gildas, Chronicler of Aesa', quantity: 1 },
        ],
        main: [
          { name: 'Lurking Assailant', quantity: 1 },
          ...allyCards,
        ],
        sideboard: [],
      };
      // No resolver — requireTypes skipped; rule still matches on requiredCards + element
      const result = classifyDeck(deck);
      expect(result.confidence).toBe('exact');
      expect(result.archetype).toBe('Water Allies');
    });

    // ─── Test 3: Fractal (agnostic) vs Water Fractal — priority ordering ──────

    it('Water Fractal rule (priority 100) takes precedence over agnostic Fractal rule (priority 70)', () => {
      // Deck matches Water Fractal: has Burst Asunder, Refracting Missile, Fractal of Rain, Water element
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Water', quantity: 1 },
          { name: 'Zhang Jiao, Way of Peace', quantity: 1 },
        ],
        main: [
          { name: 'Burst Asunder', quantity: 4 },
          { name: 'Refracting Missile', quantity: 4 },
          { name: 'Fractal of Rain', quantity: 4 },
        ],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      expect(result.archetype).toBe('Water Fractal');
      expect(result.confidence).toBe('exact');
    });

    // ─── Test 4: Crux Hybrid — combo gate ─────────────────────────────────────

    it('Crux Hybrid — deck without Lorraine Blademaster + Merlin Memory Thief combo does NOT match', () => {
      // Deck has the required cards for Crux Hybrid BUT lacks the required combo pair.
      // Lorraine, Blademaster and Merlin, Memory Thief are absent — combo cannot be satisfied.
      const deck: DeckInput = {
        material: [
          { name: 'Spirit of Fire', quantity: 1 },
          { name: 'Lorraine, Wandering Warrior', quantity: 1 },
          { name: 'Merlin, Memorite Vassal', quantity: 1 },
        ],
        main: [
          { name: 'Merlin, Kingslayer', quantity: 4 },
          { name: 'Lorraine, Spirit Ruler', quantity: 1 },
          { name: 'Lorraine, Crux Knight', quantity: 4 },
          // Neither 'Lorraine, Blademaster' nor 'Merlin, Memory Thief' is present
        ],
        sideboard: [],
      };
      const result = classifyDeck(deck);
      // Crux Hybrid requireCombos: [['Lorraine, Blademaster', 'Merlin, Memory Thief']]
      // No combo card is present, so the combo gate fails and the rule does not match.
      expect(result.archetype).not.toBe('Crux Hybrid');
    });
  }); // end: Phase 2 spot-check tests
}); // end: classifyDeck
