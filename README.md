# Lantern Duel — a card duel of four lights

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/cariuang15/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/cariuang15/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Outplay the Lantern Fox in an original card duel, made for the make.fun
bounty **best-card-game-20261218-0000** ($100, 50 paid places).

- **A readable opponent** — the Fox always shows its next move: shield its
  strike, race its heal, or spend the quiet turn setting up a combo. Hoard
  too much shield and it answers with a shield-shattering curse.
- **Four lights, four shapes** — Ember ◆ burns and poisons, Wave ● guards,
  Leaf ▲ mends, Star ★ draws and surges. Twelve card types, a 24-card deck.
- **Resonance** — play two cards of the same light in one turn and the
  second flares with +3 power.
- Energy grows as the duel deepens; poison ticks down; every round the
  Fox hits harder. Win and loss screens close the duel with your score.

## Play

Serve it locally, then open http://localhost:8080:

```
node serve.ts
```

Click a card (or press keys 1–7) to play it, Space or the END TURN
button to hand the turn to the Fox. Static files only, no network,
all art and sound drawn and synthesised in code.

## Layout

- `game/` — the game (`index.html` + `src/`: cards, state, ai, render,
  audio, shots, main)
- `screenshots/` — battle, title, victory and defeat, real renders
- `main.ts` — hands the game in, writing `/output/dossier.json`
