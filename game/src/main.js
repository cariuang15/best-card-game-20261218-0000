// Lantern Duel — entry point: input, turn flow, event feedback.
import { newDuel, playCard, endTurn, say } from './state.js';
import { chooseIntent } from './ai.js';
import { buildLanterns, renderAll, banner, floatNumber, shake, showEnd } from './render.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() % 1000000000);
let state = newDuel(seed);
let busy = false;

buildLanterns();

function refresh() { renderAll(state, onCard); }

function react(events) {
  if (!events) return;
  for (const ev of events) {
    if (ev.type === 'card') sfx.play(ev.card.suit);
    if (ev.type === 'resonance') { sfx.resonance(); banner('✦ RESONANCE ✦'); }
    if (ev.type === 'foe-hurt' && ev.amount > 0) {
      floatNumber('foe', `-${ev.amount}`, ev.poison ? '#a6e388' : '#ff8a6b');
      shake('foe'); sfx.hurt();
    }
    if (ev.type === 'hero-hurt' && ev.amount > 0) {
      floatNumber('hero', `-${ev.amount}`, '#ff6b6b');
      shake('hero'); sfx.hurt();
    }
    if (ev.type === 'hero-shield') { floatNumber('hero', `🛡 +${ev.amount}`, '#8fd0ff'); sfx.shield(); }
    if (ev.type === 'foe-shield') floatNumber('foe', `🛡 +${ev.amount}`, '#8fd0ff');
    if (ev.type === 'hero-heal' && ev.amount > 0) { floatNumber('hero', `+${ev.amount} ❤`, '#8fe388'); sfx.heal(); }
    if (ev.type === 'foe-heal' && ev.amount > 0) floatNumber('foe', `+${ev.amount} ❤`, '#8fe388');
    if (ev.type === 'foe-poison') floatNumber('foe', `☠ ${ev.amount}`, '#a6e388');
    if (ev.type === 'round') banner(`ROUND ${ev.round}`);
    if (ev.type === 'victory') { banner('🏮 VICTORY 🏮'); sfx.victory(); setTimeout(() => showEnd(state), 900); }
    if (ev.type === 'defeat') { banner('🌑 DEFEAT'); sfx.defeat(); setTimeout(() => showEnd(state), 900); }
  }
}

function onCard(index, el) {
  if (busy || state.phase !== 'play') return;
  const card = state.hand[index];
  if (!card || card.cost > state.energy) return;
  busy = true;
  el.classList.add('played');
  setTimeout(() => {
    react(playCard(state, index));
    refresh();
    busy = false;
  }, 260);
}

function onEndTurn() {
  if (busy || state.phase !== 'play') return;
  busy = true;
  banner('🦊 THE FOX MOVES');
  setTimeout(() => {
    react(endTurn(state));
    if (state.phase === 'play') state.intent = chooseIntent(state);
    refresh();
    sfx.deal();
    busy = false;
  }, 620);
}

function startDuel() {
  state = newDuel(seed + state.round * 7919 + state.cardsPlayed);
  state.phase = 'play';
  state.intent = chooseIntent(state);
  say(state, 'The Lantern Fox deals the first light. Your move, Keeper.');
  document.getElementById('title').classList.add('hidden');
  document.getElementById('endscreen').classList.add('hidden');
  banner('ROUND 1');
  sfx.deal();
  refresh();
}

document.getElementById('startbtn').addEventListener('click', startDuel);
document.getElementById('againbtn').addEventListener('click', startDuel);
document.getElementById('endturn').addEventListener('click', onEndTurn);
window.addEventListener('keydown', (e) => {
  if (state.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) { startDuel(); return; }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onEndTurn(); }
  const n = Number(e.key);
  if (n >= 1 && n <= 7) {
    const els = document.querySelectorAll('#hand .card');
    if (els[n - 1]) onCard(n - 1, els[n - 1]);
  }
});

const shot = params.get('shot');
if (shot) {
  stageShot(state, shot);
  if (shot !== 'title') document.getElementById('title').classList.add('hidden');
  if (state.phase === 'victory' || state.phase === 'defeat') showEnd(state);
}
refresh();
