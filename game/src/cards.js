// cards.js — the Sigilfall card pool, sigils, rarities and deck building.
// Every name, glyph and number here is original to this game.

export const SIGILS = {
  ember: { id: "ember", name: "Ember", shape: "◆", hue: "#ff7a3c", deep: "#7a2405" },
  tide:  { id: "tide",  name: "Tide",  shape: "●", hue: "#3cb6ff", deep: "#063a63" },
  thorn: { id: "thorn", name: "Thorn", shape: "▲", hue: "#5fe08a", deep: "#0b4a26" },
  star:  { id: "star",  name: "Star",  shape: "✦", hue: "#c9a6ff", deep: "#3d1a73" },
};

export const LANES = [
  { sigil: "ember", name: "Ember Lane", motto: "Where sparks take root" },
  { sigil: "tide",  name: "Tide Lane",  motto: "Where the deep answers" },
  { sigil: "thorn", name: "Thorn Lane", motto: "Where the wild keeps watch" },
];

export const RARITIES = {
  common:    { name: "Common",    frame: "#9fb4c7", glow: "rgba(159,180,199,.35)" },
  rare:      { name: "Rare",      frame: "#3cb6ff", glow: "rgba(60,182,255,.55)" },
  epic:      { name: "Epic",      frame: "#c05cff", glow: "rgba(192,92,255,.6)" },
  legendary: { name: "Legendary", frame: "#ffb63c", glow: "rgba(255,182,60,.75)" },
};

export const ABILITIES = {
  swift:   { name: "Swift",   text: "Strikes the turn it is played." },
  shield:  { name: "Shield",  text: "Blocks the first wound it takes." },
  pierce:  { name: "Pierce",  text: "Excess damage hits the hero." },
  mend:    { name: "Mend",    text: "Heal your hero for 3 when played." },
  insight: { name: "Insight", text: "Draw a card when played." },
  thorns:  { name: "Thorns",  text: "Wounds its attacker back for 1." },
  venom:   { name: "Venom",   text: "Destroys any card it wounds." },
};

// glyph: key into the SVG art table in render.js (original line-art marks).
export const CARD_POOL = [
  // ---- Ember ◆ -------------------------------------------------------
  { id: "cinder-imp",    name: "Cinder Imp",    sigil: "ember", cost: 1, power: 2, guard: 1, rarity: "common",    ability: "swift",   glyph: "flame",  flavor: "It giggles before it bites." },
  { id: "ash-hound",     name: "Ash Hound",     sigil: "ember", cost: 2, power: 3, guard: 2, rarity: "common",    ability: null,      glyph: "hound",  flavor: "It tracks by the smell of smoke." },
  { id: "flare-archer",  name: "Flare Archer",  sigil: "ember", cost: 3, power: 4, guard: 2, rarity: "rare",      ability: "pierce",  glyph: "bow",    flavor: "Every arrow is a small sunrise." },
  { id: "pyre-knight",   name: "Pyre Knight",   sigil: "ember", cost: 4, power: 4, guard: 5, rarity: "rare",      ability: "shield",  glyph: "helm",   flavor: "Her oath still smoulders." },
  { id: "coal-golem",    name: "Coal Golem",    sigil: "ember", cost: 5, power: 5, guard: 7, rarity: "epic",      ability: "thorns",  glyph: "golem",  flavor: "Slow, patient, and very warm." },
  { id: "sunmoth",       name: "Sunmoth Sovereign", sigil: "ember", cost: 6, power: 7, guard: 6, rarity: "legendary", ability: "pierce", glyph: "moth", flavor: "Dawn follows where it flies." },
  // ---- Tide ● --------------------------------------------------------
  { id: "mist-sprite",   name: "Mist Sprite",   sigil: "tide",  cost: 1, power: 1, guard: 2, rarity: "common",    ability: "insight", glyph: "drop",   flavor: "It knows a secret. Probably yours." },
  { id: "frost-warden",  name: "Frost Warden",  sigil: "tide",  cost: 2, power: 2, guard: 4, rarity: "common",    ability: "shield",  glyph: "shield", flavor: "The gate has never thawed." },
  { id: "river-serpent", name: "River Serpent", sigil: "tide",  cost: 3, power: 3, guard: 4, rarity: "rare",      ability: null,      glyph: "wave",   flavor: "The current has teeth." },
  { id: "pearl-mender",  name: "Pearl Mender",  sigil: "tide",  cost: 3, power: 2, guard: 4, rarity: "rare",      ability: "mend",    glyph: "pearl",  flavor: "She stitches tides back together." },
  { id: "storm-caller",  name: "Storm Caller",  sigil: "tide",  cost: 5, power: 6, guard: 5, rarity: "epic",      ability: "swift",   glyph: "bolt",   flavor: "She only ever whispers. Once." },
  { id: "abyssal-ray",   name: "Abyssal Ray",   sigil: "tide",  cost: 6, power: 6, guard: 8, rarity: "legendary", ability: "shield",  glyph: "ray",    flavor: "A shadow the size of a harbour." },
  // ---- Thorn ▲ -------------------------------------------------------
  { id: "briar-wolf",    name: "Briar Wolf",    sigil: "thorn", cost: 1, power: 2, guard: 2, rarity: "common",    ability: null,      glyph: "wolf",   flavor: "Its coat snags on everything." },
  { id: "spore-witch",   name: "Spore Witch",   sigil: "thorn", cost: 2, power: 2, guard: 3, rarity: "common",    ability: "insight", glyph: "mushroom", flavor: "Her garden dreams in green." },
  { id: "venom-viper",   name: "Venom Viper",   sigil: "thorn", cost: 3, power: 1, guard: 3, rarity: "rare",      ability: "venom",   glyph: "viper",  flavor: "One bright drop is enough." },
  { id: "thorn-dryad",   name: "Thorn Dryad",   sigil: "thorn", cost: 4, power: 3, guard: 6, rarity: "rare",      ability: "mend",    glyph: "leaf",   flavor: "She prunes what threatens the grove." },
  { id: "moss-giant",    name: "Moss Giant",    sigil: "thorn", cost: 5, power: 4, guard: 9, rarity: "epic",      ability: "thorns",  glyph: "tree",   flavor: "Birds nest in his shoulders." },
  { id: "elder-treant",  name: "Elder of Roots", sigil: "thorn", cost: 6, power: 5, guard: 10, rarity: "legendary", ability: "thorns", glyph: "roots",  flavor: "It remembers the first rain." },
  // ---- Star ✦ (wild: matches every lane) -----------------------------
  { id: "clockwork-owl", name: "Clockwork Owl", sigil: "star",  cost: 2, power: 2, guard: 2, rarity: "rare",      ability: "insight", glyph: "owl",    flavor: "It ticks when danger is near." },
  { id: "moon-oracle",   name: "Moon Oracle",   sigil: "star",  cost: 4, power: 3, guard: 5, rarity: "epic",      ability: "mend",    glyph: "moon",   flavor: "She reads tomorrow in still water." },
  { id: "gilded-sphinx", name: "Gilded Sphinx", sigil: "star",  cost: 5, power: 5, guard: 6, rarity: "epic",      ability: "shield",  glyph: "sphinx", flavor: "Answer, or be answered." },
  { id: "void-revenant", name: "Void Revenant", sigil: "star",  cost: 6, power: 8, guard: 5, rarity: "legendary", ability: "swift",   glyph: "void",   flavor: "It fell out of the sky, still falling." },
];

export const cardById = (id) => CARD_POOL.find((c) => c.id === id);

// A 24-card deck: two copies of the twelve-card core curve, shuffled.
// Deterministic when handed a seeded rng (used by the demo scenes).
export function buildDeck(rng = Math.random) {
  const core = [
    "cinder-imp", "mist-sprite", "briar-wolf", "ash-hound",
    "frost-warden", "spore-witch", "flare-archer", "river-serpent",
    "venom-viper", "pyre-knight", "thorn-dryad", "clockwork-owl",
  ];
  const reach = [
    "pearl-mender", "coal-golem", "storm-caller", "moss-giant",
    "moon-oracle", "gilded-sphinx", "sunmoth", "abyssal-ray",
    "elder-treant", "void-revenant", "ash-hound", "river-serpent",
  ];
  const deck = [...core, ...reach].map((id) => ({ ...cardById(id) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Small deterministic PRNG so demo scenes and tests are reproducible.
export function seededRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

// True when a card enjoys its lane: matching sigil, or Star (wild).
export function sigilMatches(card, laneIndex) {
  return card.sigil === "star" || card.sigil === LANES[laneIndex].sigil;
}
