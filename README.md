# SIGILFALL — Duel of the Three Lanes

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/m1651/makefun-best-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/m1651/makefun-best-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original lane-duel card game built for the make.fun "Make the best card game" bounty. Face the Archon of the Vale across three sigil lanes — Ember, Tide and Thorn. Matching a card's sigil to its lane grants +1 power, Star cards are wild, and filling all three lanes earns the Triad bonus. Energy ramps each turn, cards strike across their lane, empty lanes take direct hero damage, and seven abilities (Shield, Pierce, Mend, Insight, Thorns, Venom, Swift) shape every duel.

## Play

Serve the `game/` folder with any static HTTP server and open `index.html` in a desktop browser — no network requests, no build step, no external assets.

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

## Controls

- Mouse: click a card in hand, then click a lane to play it; click End Turn to strike.
- Keyboard: `1`–`6` select a card, `←`/`→` choose a lane, `Enter` plays, `Space` ends the turn, `H` help, `M` mute.

Three difficulties (Novice, Adept, Archon), a 22-card original pool with rarity frames and hand-drawn SVG glyphs, synthesized WebAudio sound effects, a battle log, and win/loss screens with duel stats and rematch.

## Layout

- `game/` — the playable static game (`index.html`, `src/*.js`, `src/style.css`)
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the competition kit's dossier library, unchanged
- `screenshots/` — real renders of the game: title, table, win and loss screens

## License

MIT — see `LICENSE`.
