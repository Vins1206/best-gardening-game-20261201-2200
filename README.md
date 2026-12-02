# Sunpetal Garden — Grow the Grove

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Vins1206/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Vins1206/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An entry for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200): a complete, original gardening game that runs offline in a desktop browser from static files, played with keyboard and mouse.

## What it is

You run a little grove through 28 days and four seasons — Spring, Summer, Autumn, Winter — planting, watering and harvesting across 12 beds. Six original crops pay off on different schedules: fast Sunpetals for quick coins, slow Ember Pumpkins and Cloud Melons for the big payout, and each season boosts one crop, so *what you plant now* is the real decision. Moist soil grows twice as fast, rain waters every bed for free, weeds choke growth until you hoe them out, and the goal is 600 coins by the Harvest Festival.

The screen always shows the whole game at a glance: beds with crops at several growth stages, the gardener with her watering can in hand, the seed and harvest inventory, and the season calendar with the day, weather and goal progress.

## How to play

- **Click a seed** in the left panel (or press **1–6**), then **click a bed** to plant it.
- **Q** picks up the watering can, **click a bed** to water it — moist soil grows twice as fast.
- **E** picks up the basket, **click a ripe bed** (it sparkles) to harvest it for coins.
- **R** picks up the hoe to clear weeds. **B** buys another seed of the selected crop.
- **Space** (or the End Day button) sleeps and grows the garden a day. **M** mutes the sounds. **N** starts a new season after the game ends.

## How to run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network request: `game/index.html` plus its modules under `game/src/` are the whole game. Sounds are synthesized live with WebAudio. Screenshots live in `screenshots/` and are real renders of the game's own code (`?shot=cover|start|mid|harvest` stages each scene).

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `game/index.html` — the page; `game/src/config.js` (crops, seasons, tuning), `game/src/state.js` (garden rules), `game/src/render.js` (canvas drawing), `game/src/input.js` (keyboard + mouse), `game/src/audio.js` (synthesized sounds), `game/src/shots.js` (screenshot scenes), `game/src/main.js` (game loop).
- `screenshots/` — 4 screenshots of the game itself.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
