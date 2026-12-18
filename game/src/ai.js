// The Lantern Fox: a readable opponent. It always shows its next move,
// so every hand is a decision — shield the strike, race the heal, or
// spend the quiet turn setting up a resonance.
export function chooseIntent(state) {
  const { foe, hero, round, rng } = state;
  const scale = Math.floor((round - 1) / 2);
  const roll = rng();

  // Wounded Foxes mend — unless poison makes healing a losing race.
  if (foe.hp <= foe.max * 0.35 && foe.poison < 4 && roll < 0.55) {
    return { kind: 'mend', power: 7 + scale, label: `will mend <b>+${7 + scale} life</b>` };
  }
  // A big shield invites the curse that shatters it.
  if (hero.shield >= 10 && roll < 0.6) {
    return { kind: 'curse', power: 5 + scale, label: `will <b>shatter your shield</b> and burn for ${5 + scale}` };
  }
  if (roll < 0.22) {
    return { kind: 'guard', power: 8 + scale * 2, label: `will gain <b>${8 + scale * 2} shield</b>` };
  }
  const power = 8 + scale * 2 + Math.floor(rng() * 4);
  return { kind: 'strike', power, label: `will strike for <b>${power} damage</b>` };
}
