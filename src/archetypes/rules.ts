/**
 * Archetype rule definitions for Grand Archive deck classification.
 *
 * Rule strategy:
 * - requiredCards are cards with >=80% inclusion in the archetype's typical composition
 * - High-priority rules use more specific required cards (less likely to false-positive)
 * - excludedCards disambiguate archetypes that share many of the same cards
 */

export interface ArchetypeRule {
  /** Archetype display name */
  name: string;
  /**
   * Cards that MUST be present in the deck (in any zone).
   * minQuantity defaults to 1 if omitted.
   */
  requiredCards: Array<{ name: string; minQuantity?: number }>;
  /** Cards that MUST NOT be present (for disambiguation between similar archetypes) */
  excludedCards?: string[];
  /** Primary element requirement — deck must include a Spirit of <element> in material */
  requiredElement?: string;
  /**
   * Type-count constraints keyed by raw type string from Firestore `cardTypes[]`
   * (e.g. 'Ally', 'Action', 'Phantasia', 'Domain', 'Token').
   * Positive value = minimum count required across the deck (material + main + sideboard).
   * Negative value = maximum count allowed (e.g. -5 means at most 5 cards of that type).
   * Evaluated only when a CardTypeResolver is provided; skipped entirely otherwise
   * (graceful degradation — rule can still match on other criteria).
   */
  requireTypes?: Record<string, number>;
  /**
   * OR-of-ANDs combo requirement: at least one combo (inner array) must have ALL named
   * cards present in the deck. Evaluated independently of `requireTypes`.
   * Example: [['Card A', 'Card B'], ['Card A', 'Card C']] matches if the deck contains
   * (Card A AND Card B) OR (Card A AND Card C).
   */
  requireCombos?: string[][];
  /**
   * Higher priority rules are tried first.
   * 90-100 = highly discriminating (unique champion chain + unique key cards,
   *          or rules using requireTypes / requireCombos for extra precision)
   * 80     = specific champion chain
   * 60     = element + key card combo
   * 40     = element + generic champion
   * 20     = fallback / broad patterns
   */
  priority: number;
}

/**
 * Archetype rules covering 14 archetypes with exact rule definitions.
 * The remaining archetypes are handled by the heuristic fallback
 * (champion card name + element → archetype name).
 */
export const ARCHETYPE_RULES: ArchetypeRule[] = [
  // =========================================================================
  // NORM SLIMES — very distinctive material chain (Silvie sovereign)
  // Source: archetype_norm_slimes.json, card_breakdown inclusion >=80%
  // =========================================================================
  {
    name: 'Norm Slimes',
    requiredCards: [
      { name: 'Spirit of Slime' },
      { name: 'Silvie, Wilds Whisperer' },
      { name: 'Storm Slime' },
      { name: 'Limitless Slime' },
    ],
    priority: 100,
  },

  // =========================================================================
  // FIRE SUZAKU — Fabled Ruby Fatestone + Guo Jia material, Suzaku's Command
  // Source: archetype_fire_suzaku.json
  // =========================================================================
  {
    name: 'Fire Suzaku',
    requiredCards: [
      { name: 'Fabled Ruby Fatestone' },
      { name: 'Guo Jia, Chosen Disciple' },
      { name: 'Searing Truth' },
    ],
    requiredElement: 'Fire',
    priority: 100,
  },

  // =========================================================================
  // WATER GENBU — Fabled Sapphire Fatestone + Guo Jia material, Tidestone Bovine
  // Source: archetype_water_genbu.json
  // =========================================================================
  {
    name: 'Water Genbu',
    requiredCards: [
      { name: 'Fabled Sapphire Fatestone' },
      { name: 'Guo Jia, Chosen Disciple' },
      { name: 'Tidestone Bovine' },
    ],
    requiredElement: 'Water',
    priority: 100,
  },

  // =========================================================================
  // WIND SEIRYUU — Fabled Azurite Fatestone + all Guo Jia chain, Seiryuu's Command
  // Source: archetype_wind_seiryuu.json
  // =========================================================================
  {
    name: 'Wind Seiryuu',
    requiredCards: [
      { name: 'Fabled Azurite Fatestone' },
      { name: "Guo Jia, Heaven's Favored" },
      { name: "Byakko's Command" },
    ],
    requiredElement: 'Wind',
    priority: 100,
  },

  // =========================================================================
  // WATER AETHERWING — Diana Aether Dilettante + Aquamirage Whisper champion
  // Source: archetype_water_aetherwing.json
  // =========================================================================
  {
    name: 'Water Aetherwing',
    requiredCards: [
      { name: 'Diana, Aether Dilettante' },
      { name: 'Aquamirage Whisper' },
      { name: 'Weaving Manastream' },
      { name: 'Krustallan Archer' },
    ],
    requiredElement: 'Water',
    priority: 100,
  },

  // =========================================================================
  // WATER FRACTAL — Burst Asunder champion + Fractal package
  // Source: archetype_water_fractal.json
  // =========================================================================
  {
    name: 'Water Fractal',
    requiredCards: [
      { name: 'Burst Asunder' },
      { name: 'Refracting Missile' },
      { name: 'Fractal of Rain' },
    ],
    requiredElement: 'Water',
    priority: 100,
  },

  // =========================================================================
  // WIND SHADOWSTRIKE — Tristan chain + Shadowstrike champion + Surveil the Winds
  // Source: archetype_wind_shadowstrike.json
  // =========================================================================
  {
    name: 'Wind Shadowstrike',
    requiredCards: [
      { name: 'Tristan, Shadowdancer' },
      { name: 'Shadowstrike' },
      { name: 'Surveil the Winds' },
      { name: 'Incapacitate' },
    ],
    requiredElement: 'Wind',
    priority: 100,
  },

  // =========================================================================
  // WIND RAZORGALE — Razorgale Calling + Fairy Whispers package
  // Source: archetype_wind_razorgale.json
  // =========================================================================
  {
    name: 'Wind Razorgale',
    requiredCards: [
      { name: 'Razorgale Calling' },
      { name: 'Fairy Whispers' },
      { name: 'Veiling Breeze' },
      { name: 'Windmill Engineer' },
    ],
    excludedCards: ['Shadowstrike'],
    requiredElement: 'Wind',
    priority: 90,
  },

  // =========================================================================
  // FIRE CRUX MAGE — Merlin Kingslayer champion + Creative Shock + Fireball
  // Source: archetype_fire_crux_mage.json
  // =========================================================================
  {
    name: 'Fire Crux Mage',
    requiredCards: [
      { name: 'Merlin, Kingslayer' },
      { name: 'Merlin, Memory Thief' },
      { name: 'Creative Shock' },
      { name: 'Fireball' },
      { name: 'Incarnate Majesty' },
    ],
    requiredElement: 'Fire',
    priority: 90,
  },

  // =========================================================================
  // FIRE LUXEM ZANDER — Zander chain + Lightweaver's Assault + Luxem Sight
  // Source: archetype_fire_luxem_zander.json
  // =========================================================================
  {
    name: 'Fire Luxem Zander',
    requiredCards: [
      { name: 'Zander, Prepared Scout' },
      { name: "Lightweaver's Assault" },
      { name: 'Luxem Sight' },
      { name: 'Gleaming Cut' },
    ],
    requiredElement: 'Fire',
    priority: 90,
  },

  // =========================================================================
  // FIRE OBLATION CIEL — Ciel chain + Baleful Oblation
  // Source: archetype_fire_oblation_ciel.json
  // =========================================================================
  {
    name: 'Fire Oblation Ciel',
    requiredCards: [
      { name: 'Ciel, Loyal Valet' },
      { name: 'Ciel, Omenbringer' },
      { name: "Ciel, Mirage's Grave" },
      { name: 'Baleful Oblation' },
    ],
    requiredElement: 'Fire',
    priority: 90,
  },

  // =========================================================================
  // HORSE AND TAXES — Vanitas chain (all 3 levels) + Red Hare + Dilu
  // Source: archetype_horse_and_taxes.json
  // =========================================================================
  {
    name: 'Horse and Taxes',
    requiredCards: [
      { name: 'Vanitas, Convergent Ruin' },
      { name: 'Vanitas, Dominus Rex' },
      { name: 'Vanitas, Obliviate Schemer' },
      { name: 'Dilu, Auspicious Charger' },
    ],
    priority: 100,
  },

  // =========================================================================
  // WIND ALLIES — Gildas champion + Wind Spirit + Dream Fairy
  // Source: archetype_wind_allies.json
  // Deliberately lower priority — Wind Allies has many sub-variants
  // =========================================================================
  {
    name: 'Wind Allies',
    requiredCards: [
      { name: 'Spirit of Wind' },
      { name: 'Gildas, Chronicler of Aesa' },
      { name: 'Dream Fairy' },
    ],
    requiredElement: 'Wind',
    excludedCards: ['Razorgale Calling', 'Shadowstrike', 'Lorraine, Spirit Ruler'],
    priority: 50,
  },

  // =========================================================================
  // WIND SPIRIT RULER LORRAINE — Lorraine Spirit Ruler champion + Crux Sight + Ghosts of Pendragon
  // Source: deck_54305_1133_wind_spirit_ruler.json
  // =========================================================================
  {
    name: 'Wind Spirit Ruler Lorraine',
    requiredCards: [
      { name: 'Lorraine, Spirit Ruler' },
      { name: 'Crux Sight' },
      { name: 'Ghosts of Pendragon' },
      { name: 'Spirit Blade: Ascension' },
    ],
    requiredElement: 'Wind',
    priority: 95,
  },

  // =========================================================================
  // FIRE CRUX KNIGHT LORRAINE — Lorraine Ascendant Wings + Crux Knight package
  // Source: meta season data, champion = Lorraine, Ascendant Wings
  // =========================================================================
  {
    name: 'Fire Crux Knight Lorraine',
    requiredCards: [
      { name: 'Lorraine, Ascendant Wings' },
      { name: 'Crux Sight' },
    ],
    requiredElement: 'Fire',
    excludedCards: ['Spirit Blade: Ascension'],
    priority: 85,
  },

  // =========================================================================
  // FIRE AGGRO LORRAINE — Lorraine Blademaster material + Arthur Young Heir main
  // Source: deck_27292_319_ascent_worlds_winner.json (Worlds winner)
  // =========================================================================
  {
    name: 'Fire Aggro Lorraine',
    requiredCards: [
      { name: 'Lorraine, Wandering Warrior' },
      { name: 'Lorraine, Blademaster' },
      { name: 'Arthur, Young Heir' },
    ],
    requiredElement: 'Fire',
    excludedCards: ['Lorraine, Spirit Ruler', 'Lorraine, Ascendant Wings', 'Crux Sight'],
    priority: 80,
  },

  // =========================================================================
  // FIRE AGGRO ZANDER — Zander Prepared Scout + Fire aggro package (no Luxem)
  // Source: deck_54305_10995_fire_aggro_zander.json
  // =========================================================================
  {
    name: 'Fire Aggro Zander',
    requiredCards: [
      { name: 'Zander, Prepared Scout' },
      { name: 'Arthur, Young Heir' },
      { name: 'Red Hare, Unrivaled Stallion' },
    ],
    requiredElement: 'Fire',
    excludedCards: ["Lightweaver's Assault", 'Luxem Sight'],
    priority: 80,
  },

  // =========================================================================
  // FIRE AGGRO MERLIN — Merlin Memorite Vassal + Fire aggro package
  // Source: deck_54305_17561_fire_aggro_merlin.json
  // =========================================================================
  {
    name: 'Fire Aggro Merlin',
    requiredCards: [
      { name: 'Merlin, Memorite Vassal' },
      { name: 'Arthur, Young Heir' },
      { name: 'Red Hare, Unrivaled Stallion' },
    ],
    requiredElement: 'Fire',
    excludedCards: ['Merlin, Kingslayer', 'Creative Shock', 'Fireball'],
    priority: 80,
  },

  // =========================================================================
  // WATER EXIA JIN MILL — Jin chain + mill package (Dynastic Whirlpool)
  // Source: deck_54305_11912_water_mill.json
  // =========================================================================
  {
    name: 'Water Exia Jin Mill',
    requiredCards: [
      { name: 'Jin, Undying Resolve' },
      { name: 'Dynastic Whirlpool' },
      { name: 'Transfusive Aura' },
    ],
    requiredElement: 'Water',
    priority: 95,
  },

  // =========================================================================
  // CHAMPIONLESS — Forged Scalemail as "champion" (no true champion in material)
  // Source: archetype_championless.json
  // Note: The champion_card is "Forged Scalemail" (an equipment, not a champion)
  // =========================================================================
  {
    name: 'Championless',
    requiredCards: [
      { name: 'Forged Scalemail' },
    ],
    priority: 100,
  },

  // =========================================================================
  // RAVISHING MILL — requires Ravishing Finale + one of the Nico combo pieces
  // FoI: ravishing_mill (require_combos distinguishes from generic Ravishing decks)
  // =========================================================================
  {
    name: 'Ravishing Mill',
    requiredCards: [
      { name: 'Ravishing Finale' },
    ],
    requireCombos: [
      ['Ravishing Finale', 'Nico, Whiplash Allure'],
      ['Ravishing Finale', "Nico, Rapture's Embrace"],
    ],
    priority: 100,
  },

  // =========================================================================
  // CRUX HYBRID — Merlin + Lorraine hybrid build, gated on combo pair
  // FoI: crux_hybrid (require_combos: Lorraine Blademaster + Merlin Memory Thief)
  // =========================================================================
  {
    name: 'Crux Hybrid',
    requiredCards: [
      { name: 'Merlin, Kingslayer' },
      { name: 'Lorraine, Spirit Ruler' },
      { name: 'Lorraine, Crux Knight' },
    ],
    requireCombos: [
      ['Lorraine, Blademaster', 'Merlin, Memory Thief'],
    ],
    priority: 95,
  },

  // =========================================================================
  // ERUPTING RHAPSODY — Fire combo archetype with Erupting Rhapsody as key card
  // FoI: erupting (subtype Rhapsody — Erupting Rhapsody as distinguishing card)
  // =========================================================================
  {
    name: 'Erupting Rhapsody',
    requiredCards: [
      { name: 'Erupting Rhapsody' },
    ],
    priority: 90,
  },

  // =========================================================================
  // ERUPTING CRESCENDO — Fire combo archetype with Volcanic Crescendo as key card
  // FoI: erupting (subtype Crescendo — Volcanic Crescendo as distinguishing card)
  // =========================================================================
  {
    name: 'Erupting Crescendo',
    requiredCards: [
      { name: 'Volcanic Crescendo' },
    ],
    priority: 90,
  },

  // =========================================================================
  // OBLATION — Baleful Oblation + one of three activation combos
  // FoI: oblation (require_combos gating distinguishes from Fire Oblation Ciel)
  // =========================================================================
  {
    name: 'Oblation',
    requiredCards: [
      { name: 'Baleful Oblation' },
    ],
    requireCombos: [
      ['Baleful Oblation', 'Advent of the Stormcaller'],
      ['Baleful Oblation', 'Golden Checkmate'],
      ['Baleful Oblation', 'Ionized Asceticism'],
    ],
    priority: 85,
  },

  // =========================================================================
  // CINDERBLOOM COMBO — Cinderbloom Tender + Searing Rebuke combo
  // FoI: cinderbloom_combo (require_combos)
  // =========================================================================
  {
    name: 'Cinderbloom Combo',
    requiredCards: [
      { name: 'Cinderbloom Tender' },
    ],
    requireCombos: [
      ['Cinderbloom Tender', 'Searing Rebuke'],
    ],
    priority: 85,
  },

  // =========================================================================
  // WAKEUP COMBO — Second Wind / Rallied Advance package with activation combos
  // FoI: wakeup_combo (require_combos)
  // =========================================================================
  {
    name: 'Wakeup Combo',
    requiredCards: [
      { name: 'Second Wind' },
      { name: 'Rallied Advance' },
      { name: 'Draught of Stamina' },
    ],
    excludedCards: [
      "Seiryuu's Command",
      'Incarnate Majesty',
    ],
    requireCombos: [
      ['Mad Hatter, Morose Heritor', 'Ranger Strides'],
      ['Invective Instruction', 'Second Wind'],
      ['Ranger Strides', 'Second Wind'],
      ['Invigorating Concoction', 'Draught of Stamina'],
    ],
    priority: 85,
  },

  // =========================================================================
  // FIRE AETHERWING — Action-heavy Fire archetype using Aetherwing package
  // FoI: fire_aetherwing (require_element Fire, require_types ACTION >= 30)
  // =========================================================================
  {
    name: 'Fire Aetherwing',
    requiredCards: [
      { name: 'Trivariate Dream' },
      { name: "Seeker's Aetherwing" },
      { name: "Salamander's Breath" },
      { name: 'Ignition Draw' },
    ],
    excludedCards: [
      "Constellation's Blessing",
      'Guided Starlight',
      'Meteoric Volley',
      'Sidereal Spellshot',
      'Poised Occlusion',
    ],
    requiredElement: 'Fire',
    requireTypes: { Action: 30 },
    priority: 85,
  },

  // =========================================================================
  // SLICE AND DICE — Action-dense deck with Slice and Dice key card
  // FoI: slice_and_dice (require_types ACTION >= 29, exclusions disambiguate)
  // =========================================================================
  {
    name: 'Slice and Dice',
    requiredCards: [
      { name: 'Slice and Dice' },
    ],
    excludedCards: [
      'Shadowstrike',
      'Corhazi Trapper',
      "Lightweaver's Assault",
    ],
    requireTypes: { Action: 29 },
    priority: 85,
  },

  // =========================================================================
  // WATER ALLIES — Water Gildas ally-swarm archetype
  // FoI: water_allies (require_types ALLY >= 20, Water element, exclusions)
  // Note: Sleeved requires ALL requiredCards to be present (AND semantics).
  // Water Allies is discriminated primarily by element + type-count + exclusions;
  // requiredCards uses only the champion + two Water-specific ally package cards.
  // =========================================================================
  {
    name: 'Water Allies',
    requiredCards: [
      { name: 'Gildas, Chronicler of Aesa' },
      { name: 'Lurking Assailant' },
    ],
    excludedCards: [
      'Spirit Blade: Ensoul',
      'Dawn of Ashes',
      'Fabled Sapphire Fatestone',
    ],
    requiredElement: 'Water',
    requireTypes: { Ally: 20 },
    priority: 80,
  },

  // =========================================================================
  // UMBRA RANGER — Carter / Mindbreak Umbra ranger package
  // FoI: umbra_ranger
  // =========================================================================
  {
    name: 'Umbra Ranger',
    requiredCards: [
      { name: 'Carter, Synthetic Reaper' },
      { name: 'Mindbreak Bullet' },
      { name: 'Umbral Tithe' },
      { name: 'False Step' },
      { name: 'Gloamspire Wraith' },
      { name: "Demon's Aim" },
      { name: 'Nightmare Coil' },
    ],
    excludedCards: [
      "Ciel, Mirage's Grave",
      'Alice, Phantom Monarch',
      'Tristan, Shadowdancer',
    ],
    priority: 80,
  },

  // =========================================================================
  // ARCANE — Rai Storm Seer arcane spell package
  // FoI: arcane
  // =========================================================================
  {
    name: 'Arcane',
    requiredCards: [
      { name: 'Rai, Storm Seer' },
      { name: 'Arcane Blast' },
      { name: 'Advent of the Stormcaller' },
      { name: 'Erratic Bolt' },
      { name: 'Voltaic Sphere' },
      { name: 'Spellshield: Arcane' },
    ],
    excludedCards: [
      'Baleful Oblation',
      "Guo Jia, Heaven's Favored",
      "Ciel, Mirage's Grave",
    ],
    priority: 80,
  },

  // =========================================================================
  // NEOS — Atmos Armor / Sentinel-summoning archetype
  // FoI: neos
  // =========================================================================
  {
    name: 'Neos',
    requiredCards: [
      { name: 'Atmos Armor Type-Ares' },
      { name: 'Cordelia, Aurous Kaiser' },
      { name: 'Summon Sentinels' },
      { name: 'Assemble the Ancients' },
      { name: 'Blade of Creation' },
      { name: 'Smash with Obelisk' },
      { name: 'Amorphous Strike' },
    ],
    excludedCards: [
      'Beguiling Coup',
    ],
    priority: 80,
  },

  // =========================================================================
  // PENGUIN MILL — Fractal of Polar Depths mill archetype
  // FoI: penguin_mill (excludes Ravishing Finale to avoid overlap with Ravishing Mill)
  // =========================================================================
  {
    name: 'Penguin Mill',
    requiredCards: [
      { name: 'Fractal of Polar Depths' },
    ],
    excludedCards: [
      'Ravishing Finale',
      'Guo Jia, Blessed Scion',
      'Zhang Jiao, Way of Peace',
      'Dynastic Whirlpool',
    ],
    priority: 80,
  },

  // =========================================================================
  // CRUX ASSASSIN — Spirit Blade Terminus / Soultrace sheen build
  // FoI: crux_assassin
  // =========================================================================
  {
    name: 'Crux Assassin',
    requiredCards: [
      { name: 'Spirit Blade: Terminus' },
      { name: 'Luminous Quartz' },
      { name: 'Soultrace Tesselation' },
    ],
    excludedCards: [
      'Lorraine, Crux Knight',
      'Lorraine, Spirit Ruler',
      'Merlin, Kingslayer',
    ],
    priority: 80,
  },

  // =========================================================================
  // UMBRA GUARDIAN — Carter / Beguiling Coup Umbra guardian package
  // FoI: umbra_guardian
  // =========================================================================
  {
    name: 'Umbra Guardian',
    requiredCards: [
      { name: 'Beguiling Coup' },
      { name: 'Carter, Synthetic Reaper' },
      { name: 'Extorting Blackjack' },
      { name: 'Soutirer Vortex' },
      { name: 'Ombreux Chevalier' },
      { name: 'Baleful Oblation' },
      { name: 'Spirelle, Schwartz Queen' },
      { name: 'Grim Pastiche' },
      { name: 'Pouvoir Absolu' },
      { name: "Nocturne's Oblivion" },
      { name: 'Sinistre Stab' },
    ],
    excludedCards: [
      'Diana, Duskstalker',
      'Diana, Cursebreaker',
      'Alice, Phantom Monarch',
      'Tristan, Shadowdancer',
      'Advent of the Stormcaller',
      'Golden Checkmate',
    ],
    priority: 80,
  },

  // =========================================================================
  // BEAST — Geldus / Lynx beast package
  // FoI: beast
  // =========================================================================
  {
    name: 'Beast',
    requiredCards: [
      { name: 'Geldus, Terror of Dorumegia' },
      { name: 'Capricious Lynx' },
      { name: 'Tempest Silverback' },
    ],
    excludedCards: [
      'Fireball',
      'Spirit Blade: Ascension',
      'Storm Slime',
      'Ethereal Slime',
    ],
    priority: 80,
  },

  // =========================================================================
  // BYAKKO — Fabled Emerald Fatestone archetype
  // FoI: byakko
  // =========================================================================
  {
    name: 'Byakko',
    requiredCards: [
      { name: 'Fabled Emerald Fatestone' },
    ],
    priority: 80,
  },

  // =========================================================================
  // LUXEM TAMER — Felicitous Flock + Fatestone of Heaven tamer package
  // FoI: luxem_tamer
  // =========================================================================
  {
    name: 'Luxem Tamer',
    requiredCards: [
      { name: 'Felicitous Flock' },
      { name: 'Fatestone of Heaven' },
      { name: 'Glorious Presence' },
    ],
    excludedCards: [
      'Zander, Blinding Steel',
      "Zander, Corhazi's Chosen",
      'Tonoris, Genesis Aegis',
      "Seiryuu's Command",
    ],
    priority: 80,
  },

  // =========================================================================
  // TERA CLERIC — Scepter of Awakening / Diao Chan Tera cleric package
  // FoI: tera_cleric
  // =========================================================================
  {
    name: 'Tera Cleric',
    requiredCards: [
      { name: 'Scepter of Awakening' },
      { name: 'Blossoming Denial' },
      { name: "Season's End" },
      { name: "Bloom: Winter's Chill" },
      { name: 'Maiden of Primal Virtue' },
    ],
    excludedCards: [
      'Kongming, Fel Eidolon',
    ],
    priority: 80,
  },

  // =========================================================================
  // TERA MAGE — Leeching Bolt / Yudi mage package
  // FoI: tera_mage
  // =========================================================================
  {
    name: 'Tera Mage',
    requiredCards: [
      { name: 'Leeching Bolt' },
      { name: 'Yudi, Gossamer Jade' },
      { name: 'Ruinous Pillars of Qidao' },
      { name: 'Spellshield: Tera' },
      { name: 'Conduit of Seasons' },
      { name: 'Sempiternal Sage' },
      { name: 'Bagua of Vital Demise' },
    ],
    excludedCards: [
      'Silvie, Loved by All',
      "Silvie, Earth's Tune",
      'Silvie, Slime Sovereign',
      'Diao Chan, Idyll Corsage',
    ],
    priority: 80,
  },

  // =========================================================================
  // TERA TAMER — Artificer's Opus / Kraal tamer package
  // FoI: tera_tamer
  // =========================================================================
  {
    name: 'Tera Tamer',
    requiredCards: [
      { name: "Artificer's Opus" },
      { name: 'Kraal, Stonescale Tyrant' },
      { name: "Vertus, Gaia's Roar" },
      { name: "Arima, Gaia's Wings" },
    ],
    excludedCards: [
      'Kongming, Fel Eidolon',
      'Diao Chan, Idyll Corsage',
      "Ciel, Mirage's Grave",
      'Alice, Phantom Monarch',
    ],
    priority: 80,
  },

  // =========================================================================
  // OVERLORD — Overlord Mk III archetype
  // FoI: overlord
  // =========================================================================
  {
    name: 'Overlord',
    requiredCards: [
      { name: 'Overlord Mk III' },
    ],
    excludedCards: [
      'Mary Ann, Maladroit Maid',
      'Awaken Ombre',
      'Spectral Haunting',
    ],
    priority: 80,
  },

  // =========================================================================
  // ASTRA CLERIC — Cosmic Bolt / Cometfall astra cleric package
  // FoI: astra_cleric
  // =========================================================================
  {
    name: 'Astra Cleric',
    requiredCards: [
      { name: 'Cosmic Bolt' },
      { name: 'Cometfall' },
      { name: 'Astra Sight' },
      { name: 'Spellshield: Astra' },
      { name: 'Astral Seal' },
      { name: 'Prima Materia' },
      { name: 'Astromech Attendant' },
    ],
    excludedCards: [
      'Diana, Moonpiercer',
    ],
    priority: 80,
  },

  // =========================================================================
  // ASTRA RANGER — Constellation's Blessing / Meteoric Volley astra ranger package
  // FoI: astra_ranger
  // =========================================================================
  {
    name: 'Astra Ranger',
    requiredCards: [
      { name: "Constellation's Blessing" },
      { name: 'Guided Starlight' },
      { name: 'Meteoric Volley' },
      { name: 'Sidereal Spellshot' },
      { name: 'Poised Occlusion' },
    ],
    priority: 80,
  },

  // =========================================================================
  // CATS — Wildgrowth Feline / Tempus Stalker cat archetype
  // FoI: cats
  // =========================================================================
  {
    name: 'Cats',
    requiredCards: [
      { name: 'Wildgrowth Feline' },
      { name: 'Tempus Stalker' },
    ],
    priority: 80,
  },

  // =========================================================================
  // FIREBLOOM BURN — Firebloom Flourish burn archetype
  // FoI: firebloom_burn (excludes Tera Cleric cards + Dungeon Guide)
  // =========================================================================
  {
    name: 'Firebloom Burn',
    requiredCards: [
      { name: 'Firebloom Flourish' },
    ],
    excludedCards: [
      // Tera Cleric required cards (teradiao.require in FoI)
      'Scepter of Awakening',
      'Blossoming Denial',
      "Season's End",
      "Bloom: Winter's Chill",
      'Maiden of Primal Virtue',
      'Dungeon Guide',
    ],
    priority: 80,
  },

  // =========================================================================
  // DAWN OF ASHES — Dawn of Ashes key card archetype
  // FoI: dawn_of_ashes
  // =========================================================================
  {
    name: 'Dawn of Ashes',
    requiredCards: [
      { name: 'Dawn of Ashes' },
    ],
    priority: 80,
  },

  // =========================================================================
  // SUITED — Ashen Riffle / Ace-of-suits archetype
  // FoI: suited
  // =========================================================================
  {
    name: 'Suited',
    requiredCards: [
      { name: 'Ashen Riffle' },
      { name: 'Noire, Ace of Spades' },
      { name: 'Rouge, Ace of Hearts' },
      { name: 'Bleu, Ace of Diamonds' },
      { name: 'Verita, Queen of Hearts' },
      { name: 'Edelstein, Queen of Diamonds' },
      { name: 'Senaris, Six of Diamonds' },
      { name: 'Raised Slash' },
    ],
    priority: 80,
  },

  // =========================================================================
  // TRISKIT — Triskit, Guidance Angel singleton archetype
  // FoI: triskit
  // =========================================================================
  {
    name: 'Triskit',
    requiredCards: [
      { name: 'Triskit, Guidance Angel' },
    ],
    priority: 80,
  },

  // =========================================================================
  // CHESS — Field of Ranks and Files chess token archetype
  // FoI: chess
  // =========================================================================
  {
    name: 'Chess',
    requiredCards: [
      { name: 'Field of Ranks and Files' },
      { name: 'Dropped Band' },
      { name: 'Summon Pawn' },
      { name: 'March On' },
    ],
    priority: 80,
  },

  // =========================================================================
  // UMBRA ALICE — Maledictum Vitae / Bandersnatch alice package
  // FoI: umbra_alice
  // =========================================================================
  {
    name: 'Umbra Alice',
    requiredCards: [
      { name: 'Maledictum Vitae' },
      { name: 'Bandersnatch, Fruminous Foe' },
      { name: 'Remnant of Will' },
      { name: 'Overflow the Barrow' },
      { name: 'Lost Promises' },
      { name: 'Harrow the Saved' },
    ],
    excludedCards: [
      "Ciel, Mirage's Grave",
      'Diana, Cursebreaker',
      'Diana, Duskstalker',
    ],
    priority: 80,
  },

  // =========================================================================
  // WHIRLPOOL MILL — Dynastic Whirlpool mill archetype
  // FoI: whirlpool_mill
  // =========================================================================
  {
    name: 'Whirlpool Mill',
    requiredCards: [
      { name: 'Dynastic Whirlpool' },
    ],
    priority: 80,
  },

  // =========================================================================
  // LUXEM MORDRED — Luminescent Slash Mordred archetype
  // FoI: luxem_mordred
  // =========================================================================
  {
    name: 'Luxem Mordred',
    requiredCards: [
      { name: 'Luminescent Slash' },
    ],
    priority: 80,
  },

  // =========================================================================
  // RILE — Rile the Abyss archetype
  // FoI: rile
  // =========================================================================
  {
    name: 'Rile',
    requiredCards: [
      { name: 'Rile the Abyss' },
    ],
    priority: 80,
  },

  // =========================================================================
  // EXIA — Enrage / Relentless Outburst Exia package
  // FoI: exia
  // =========================================================================
  {
    name: 'Exia',
    requiredCards: [
      { name: 'Enrage' },
      { name: 'Relentless Outburst' },
      { name: 'Exia Sight' },
      { name: 'Mend Flesh' },
      { name: 'Proof of Life' },
      { name: 'Seize Fate' },
    ],
    priority: 80,
  },

  // =========================================================================
  // FRACTAL (element-agnostic) — Burst Asunder + Phantasia type-count, element-agnostic
  // FoI: fractal (require_types PHANTASIA >= 15)
  // Priority 70 — MUST be lower than Water Fractal (100) to avoid overriding it
  // =========================================================================
  {
    name: 'Fractal',
    requiredCards: [
      { name: 'Burst Asunder' },
    ],
    excludedCards: [
      'Strategem of Myriad Ice',
      'Firebloom Flourish',
      'Dynastic Whirlpool',
    ],
    requireTypes: { Phantasia: 15 },
    priority: 70,
  },
];
