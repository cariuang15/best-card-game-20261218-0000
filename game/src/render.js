// Rendering: the table, both fighters, the Fox's shown intent, the hand.
import { SUITS } from './cards.js';

const $ = (id) => document.getElementById(id);

export function buildLanterns() {
  const stage = $('stage');
  const spots = [[6, 10], [14, 26], [88, 12], [93, 30], [4, 55], [95, 58], [24, 6], [74, 5]];
  for (const [x, y] of spots) {
    const el = document.createElement('div');
    el.className = 'lantern';
    el.style.left = `${x}%`;
    el.style.top = `${y}%`;
    el.style.animationDelay = `${(x % 5) * 0.6}s`;
    stage.appendChild(el);
  }
}

function badges(fighter, extra) {
  const parts = [];
  if (fighter.shield > 0) parts.push(`<span class="badge">🛡 ${fighter.shield} shield</span>`);
  if (extra) parts.push(extra);
  return parts.join('');
}

export function renderAll(state, onCard) {
  $('foehp').style.width = `${(state.foe.hp / state.foe.max) * 100}%`;
  $('foehptext').textContent = `❤ ${state.foe.hp} / ${state.foe.max}`;
  $('herohp').style.width = `${(state.hero.hp / state.hero.max) * 100}%`;
  $('herohptext').textContent = `❤ ${state.hero.hp} / ${state.hero.max}`;
  $('foebadges').innerHTML = badges(state.foe,
    state.foe.poison > 0 ? `<span class="badge">☠ poison ${state.foe.poison}/turn</span>` : '');
  $('herobadges').innerHTML = badges(state.hero);
  $('intent').innerHTML = state.intent
    ? `🦊 Next move: the Fox ${state.intent.label}` : '';
  $('score').innerHTML =
    `ROUND <b>${state.round}</b><br>SCORE <b>${state.score}</b><br>` +
    `deck ${state.deck.length} · discard ${state.discard.length}`;
  $('log').innerHTML = state.log.map((l) => `<div>${l}</div>`).join('');
  $('hint').textContent = state.phase === 'play'
    ? 'Click a card (or keys 1–7) · same light twice = Resonance +3 · Space ends turn' : '';

  const orbs = [];
  for (let i = 0; i < state.energyMax; i++) {
    orbs.push(`<span class="orb${i < state.energy ? '' : ' spent'}"></span>`);
  }
  $('energy').innerHTML = `${orbs.join('')}<b>${state.energy}</b>`;

  const hand = $('hand');
  hand.innerHTML = '';
  state.hand.forEach((card, i) => {
    const el = document.createElement('div');
    el.className = `card ${card.suit}${card.cost > state.energy ? ' unaffordable' : ''}`;
    el.style.animationDelay = `${i * 0.07}s`;
    el.innerHTML =
      `<div class="cost">${card.cost}</div>` +
      `<div class="suit">${SUITS[card.suit].glyph}</div>` +
      `<div class="cname">${card.name}</div>` +
      `<div class="big">${card.power}</div>` +
      `<div class="ctext">${card.text}</div>`;
    el.title = `${SUITS[card.suit].label} · cost ${card.cost}`;
    el.addEventListener('click', () => onCard(i, el));
    hand.appendChild(el);
  });
  $('endturn').disabled = state.phase !== 'play';
}

export function banner(text) {
  const el = $('banner');
  el.textContent = text;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
}

export function floatNumber(anchorId, text, colour) {
  const anchor = $(anchorId).getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'floatnum';
  el.textContent = text;
  el.style.color = colour;
  el.style.left = `${anchor.left + anchor.width / 2 - 30 + (Math.random() * 60 - 30)}px`;
  el.style.top = `${anchor.top + 10}px`;
  $('stage').appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

export function shake(id) {
  const el = $(id);
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

export function showEnd(state) {
  const won = state.phase === 'victory';
  $('endtitle').textContent = won ? '🏮 VICTORY' : '🌑 DEFEAT';
  $('endtitle').style.color = won ? 'var(--gold)' : '#9a8fb8';
  $('endsub').textContent = won
    ? 'The Lantern Fox bows, and every light on the river is yours.'
    : 'The Fox snuffs your last lantern. The river goes dark… this time.';
  $('endstats').innerHTML =
    `Rounds <b>${state.round}</b> · Cards played <b>${state.cardsPlayed}</b> · ` +
    `Resonances <b>${state.resonances}</b> · Life left <b>${state.hero.hp}</b><br>` +
    `Final score <b>${state.score}</b>`;
  $('endscreen').classList.remove('hidden');
}
