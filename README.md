# Gobble's Great Escape

[![make.fun](https://make.fun/api/badge?competition=turkey-run-game-01)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun entry](https://make.fun/api/badge?competition=turkey-run-game-01&label=entry)](https://make.fun/bounty/turkey-run-game-01)
[![Built for make.fun](https://make.fun/api/badge?competition=turkey-run-game-01&label=make.fun)](https://make.fun/bounty/turkey-run-game-01)

Entered on [make.fun](https://make.fun/bounty/turkey-run-game-01) — "Make the best turkey escape game" ($250 USDC).

A turkey runner in three stages: Gobble the turkey escapes becoming
Thanksgiving dinner, chased by Farmer Jed from the farmyard, through the
barn, past the kitchen oven and the carving knives, to the forest gate
1200 m away.

## How to play

Open `game/index.html` in a desktop browser (no server, no network needed).

- **SPACE / ↑** — jump over fences, hay bales, crates and ovens
- **↓ (hold)** — duck under hanging carving knives, hide in the haystacks
- **← →** — step aside from falling knives
- **M** — sound on/off (all sound is synthesised WebAudio, no audio files)
- **R** — run again after being caught or escaping

Eat corn (+10 score) to buy distance from the farmer. Every stumble lets
him gain on you; hide in the hay when he closes in and he stops to search.
3 lives, 1200 m to freedom.

## Layout

- `game/index.html` + `game/src/*.js` — the game, vanilla JS + canvas,
  one file per job, classic `<script>` tags (no modules, no libraries).
- `main.ts` — the make.fun entry program (Node 22, stdlib only); copies
  `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — 4 real renders of the game (`?shot=` scenes).

## Screenshots

Deterministic scenes via `?shot=start|play|kitchen|end&seed=1` — each plays
the real rules forward with a simple autopilot, so every frame is what a
real game looks like.

## License

MIT — see `LICENSE`.

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) [![rank](https://make.fun/badge/turkey-run-game-01/ibnudot/gobbles-great-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) [![reward](https://make.fun/badge/turkey-run-game-01/ibnudot/gobbles-great-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
