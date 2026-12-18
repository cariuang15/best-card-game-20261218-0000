// The deck of four lights: every card the Keeper can draw.
// Suits are told apart by colour AND shape: ember ◆, wave ●, leaf ▲, star ★.
export const SUITS = {
  ember: { glyph: '◆', label: 'Ember' },
  wave:  { glyph: '●', label: 'Wave' },
  leaf:  { glyph: '▲', label: 'Leaf' },
  star:  { glyph: '★', label: 'Star' },
};

// kind: hit (damage), guard (shield), mend (heal), venom (poison stacks),
// draw (cards), surge (energy now + hit). power is the headline number.
export const CARD_TYPES = [
  { id: 'ember-jab',    suit: 'ember', cost: 1, kind: 'hit',   power: 6,  name: 'Ember Jab',    text: 'Deal 6 damage.' },
  { id: 'ember-lance',  suit: 'ember', cost: 2, kind: 'hit',   power: 11, name: 'Ember Lance',  text: 'Deal 11 damage.' },
  { id: 'ember-venom',  suit: 'ember', cost: 1, kind: 'venom', power: 3,  name: 'Cinder Venom', text: 'Poison the Fox for 3 a turn.' },
  { id: 'wave-guard',   suit: 'wave',  cost: 1, kind: 'guard', power: 8,  name: 'Wave Guard',   text: 'Gain 8 shield.' },
  { id: 'wave-wall',    suit: 'wave',  cost: 2, kind: 'guard', power: 15, name: 'Tidal Wall',   text: 'Gain 15 shield.' },
  { id: 'wave-rip',     suit: 'wave',  cost: 1, kind: 'hit',   power: 4,  name: 'Riptide',      text: 'Deal 4 damage, draw 1 card.', draw: 1 },
  { id: 'leaf-mend',    suit: 'leaf',  cost: 1, kind: 'mend',  power: 7,  name: 'Leaf Mend',    text: 'Heal 7 life.' },
  { id: 'leaf-bloom',   suit: 'leaf',  cost: 2, kind: 'mend',  power: 13, name: 'Full Bloom',   text: 'Heal 13 life.' },
  { id: 'leaf-thorn',   suit: 'leaf',  cost: 1, kind: 'hit',   power: 5,  name: 'Thorn Flick',  text: 'Deal 5 damage, gain 4 shield.', guard: 4 },
  { id: 'star-bolt',    suit: 'star',  cost: 2, kind: 'hit',   power: 10, name: 'Star Bolt',    text: 'Deal 10 damage, draw 1 card.', draw: 1 },
  { id: 'star-surge',   suit: 'star',  cost: 0, kind: 'surge', power: 3,  name: 'Star Surge',   text: 'Deal 3 damage, gain 1 energy.' },
  { id: 'star-omen',    suit: 'star',  cost: 1, kind: 'draw',  power: 2,  name: 'Omen Reading', text: 'Draw 2 cards.' },
];

const RECIPE = [
  ['ember-jab', 3], ['ember-lance', 2], ['ember-venom', 2],
  ['wave-guard', 3], ['wave-wall', 2], ['wave-rip', 2],
  ['leaf-mend', 2], ['leaf-bloom', 1], ['leaf-thorn', 2],
  ['star-bolt', 2], ['star-surge', 2], ['star-omen', 1],
];

export function buildDeck(rng) {
  const deck = [];
  for (const [id, copies] of RECIPE) {
    const type = CARD_TYPES.find((c) => c.id === id);
    for (let i = 0; i < copies; i++) deck.push({ ...type, uid: `${id}-${i}` });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
