// Duel rules: turns, energy, resonance combos, poison, win and loss.
import { buildDeck } from './cards.js';

export const HERO_MAX = 32;
export const FOE_MAX = 72;
export const RESONANCE_BONUS = 3;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newDuel(seed) {
  const rng = mulberry32(seed);
  const state = {
    rng, phase: 'title', round: 1, score: 0, cardsPlayed: 0, resonances: 0,
    hero: { hp: HERO_MAX, max: HERO_MAX, shield: 0 },
    foe: { hp: FOE_MAX, max: FOE_MAX, shield: 0, poison: 0 },
    deck: buildDeck(rng), discard: [], hand: [],
    energy: 3, energyMax: 3, suitsThisTurn: {}, intent: null, log: [],
  };
  drawCards(state, 5);
  return state;
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (state.hand.length >= 7) return;
    if (state.deck.length === 0) {
      state.deck = state.discard.splice(0);
      for (let k = state.deck.length - 1; k > 0; k--) {
        const j = Math.floor(state.rng() * (k + 1));
        [state.deck[k], state.deck[j]] = [state.deck[j], state.deck[k]];
      }
      if (state.deck.length === 0) return;
      say(state, 'The discard flares up — deck reshuffled.');
    }
    state.hand.push(state.deck.pop());
  }
}

export function say(state, line) {
  state.log.push(line);
  if (state.log.length > 5) state.log.shift();
}

function hurt(target, amount) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const through = amount - blocked;
  target.hp = Math.max(0, target.hp - through);
  return { blocked, through };
}

// Plays hand[index]. Returns an event list for the renderer, or null if illegal.
export function playCard(state, index) {
  if (state.phase !== 'play') return null;
  const card = state.hand[index];
  if (!card || card.cost > state.energy) return null;
  state.hand.splice(index, 1);
  state.discard.push(card);
  state.energy -= card.cost;
  state.cardsPlayed++;

  const seen = state.suitsThisTurn[card.suit] || 0;
  state.suitsThisTurn[card.suit] = seen + 1;
  const resonance = seen >= 1;
  const bonus = resonance ? RESONANCE_BONUS : 0;
  if (resonance) state.resonances++;

  const events = [{ type: 'card', card, resonance }];
  const power = card.power + bonus;
  if (card.kind === 'hit' || card.kind === 'surge') {
    const r = hurt(state.foe, power);
    state.score += r.through * 10;
    events.push({ type: 'foe-hurt', amount: r.through, blocked: r.blocked });
    say(state, `${card.name} hits the Fox for ${r.through}${r.blocked ? ` (${r.blocked} shielded)` : ''}.`);
  }
  if (card.kind === 'guard' || card.guard) {
    const gain = (card.kind === 'guard' ? power : 0) + (card.guard || 0);
    state.hero.shield += gain;
    events.push({ type: 'hero-shield', amount: gain });
    say(state, `${card.name}: +${gain} shield.`);
  }
  if (card.kind === 'mend') {
    const healed = Math.min(power, state.hero.max - state.hero.hp);
    state.hero.hp += healed;
    events.push({ type: 'hero-heal', amount: healed });
    say(state, `${card.name} mends ${healed} life.`);
  }
  if (card.kind === 'venom') {
    state.foe.poison += power;
    events.push({ type: 'foe-poison', amount: power });
    say(state, `Cinder venom: the Fox burns for ${state.foe.poison} a turn.`);
  }
  if (card.kind === 'surge') {
    state.energy += 1;
    events.push({ type: 'energy', amount: 1 });
  }
  const draws = (card.kind === 'draw' ? power : 0) + (card.draw || 0);
  if (draws > 0) {
    drawCards(state, draws);
    events.push({ type: 'draw', amount: draws });
  }
  if (resonance) {
    state.score += 25;
    events.push({ type: 'resonance', suit: card.suit });
    say(state, `Resonance! The ${card.suit} light flares (+${RESONANCE_BONUS}).`);
  }
  checkEnd(state, events);
  return events;
}

// The Fox acts on the intent it showed, then a new round begins.
export function endTurn(state) {
  if (state.phase !== 'play') return null;
  const events = [];
  const intent = state.intent;
  if (intent.kind === 'strike') {
    const r = hurt(state.hero, intent.power);
    events.push({ type: 'hero-hurt', amount: r.through, blocked: r.blocked });
    say(state, `The Fox strikes for ${r.through}${r.blocked ? ` (${r.blocked} shielded)` : ''}.`);
  } else if (intent.kind === 'guard') {
    state.foe.shield += intent.power;
    events.push({ type: 'foe-shield', amount: intent.power });
    say(state, `The Fox wraps itself in ${intent.power} shield.`);
  } else if (intent.kind === 'mend') {
    const healed = Math.min(intent.power, state.foe.max - state.foe.hp);
    state.foe.hp += healed;
    events.push({ type: 'foe-heal', amount: healed });
    say(state, `The Fox licks its wounds, +${healed} life.`);
  } else if (intent.kind === 'curse') {
    state.hero.shield = 0;
    const r = hurt(state.hero, intent.power);
    events.push({ type: 'hero-hurt', amount: r.through, blocked: 0, curse: true });
    say(state, `Foxfire curse shatters your shield and burns for ${r.through}.`);
  }
  if (checkEnd(state, events)) return events;

  if (state.foe.poison > 0) {
    const r = hurt(state.foe, state.foe.poison);
    state.score += r.through * 10;
    events.push({ type: 'foe-hurt', amount: r.through, blocked: r.blocked, poison: true });
    say(state, `Venom bites the Fox for ${r.through}.`);
    state.foe.poison = Math.max(0, state.foe.poison - 1);
    if (checkEnd(state, events)) return events;
  }

  state.round++;
  state.energyMax = Math.min(6, 3 + Math.floor((state.round - 1) / 2));
  state.energy = state.energyMax;
  state.suitsThisTurn = {};
  drawCards(state, 2);
  events.push({ type: 'round', round: state.round });
  return events;
}

function checkEnd(state, events) {
  if (state.foe.hp <= 0) {
    state.phase = 'victory';
    state.score += 200 + state.hero.hp * 15;
    events.push({ type: 'victory' });
    return true;
  }
  if (state.hero.hp <= 0) {
    state.phase = 'defeat';
    events.push({ type: 'defeat' });
    return true;
  }
  return false;
}
