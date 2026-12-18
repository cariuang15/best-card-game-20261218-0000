// Screenshot staging: ?shot=battle|title|victory|defeat builds a real
// mid-duel state through the game's own rules, for the maker's screenshots.
import { playCard, endTurn, say } from './state.js';
import { chooseIntent } from './ai.js';

export function stageShot(state, shot) {
  if (shot === 'title') return;
  state.phase = 'play';
  state.intent = chooseIntent(state);

  if (shot === 'battle' || shot === 'victory' || shot === 'defeat') {
    // A few honest rounds: play what we can afford, end turn, repeat.
    for (let round = 0; round < 3 && state.phase === 'play'; round++) {
      let guard = 0;
      while (guard++ < 8) {
        const idx = state.hand.findIndex((c) => c.cost <= state.energy && c.kind !== 'mend');
        if (idx < 0) break;
        playCard(state, idx);
        if (state.phase !== 'play') break;
      }
      if (state.phase === 'play') {
        endTurn(state);
        if (state.phase === 'play') state.intent = chooseIntent(state);
      }
    }
    say(state, 'The Fox watches your hand, tail flicking.');
  }
  if (shot === 'victory' && state.phase === 'play') {
    state.foe.hp = Math.min(state.foe.hp, 4);
    state.foe.shield = 0;
    const idx = state.hand.findIndex((c) => c.kind === 'hit' && c.cost <= state.energy);
    if (idx >= 0) playCard(state, idx);
    if (state.phase === 'play') { state.foe.hp = 0; state.phase = 'victory'; state.score += 200 + state.hero.hp * 15; }
  }
  if (shot === 'defeat' && state.phase === 'play') {
    state.hero.hp = 3;
    state.hero.shield = 0;
    state.intent = { kind: 'strike', power: 9, label: 'will strike for <b>9 damage</b>' };
    endTurn(state);
  }
}
