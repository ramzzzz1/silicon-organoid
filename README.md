# The Silicon Organoid

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ramzzzz1/silicon-organoid/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ramzzzz1/silicon-organoid/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure played from **inside a living computer**. You are the Probe —
a palm-sized silver robot the World-Engine's immune system has misfiled as a corrupted
memory. Escape means crossing three chambers of flesh and brass — the Intake Valve, the
Metabolic Forge, the Neural Apex — and persuading a synapse to let you out.

Entry for the make.fun bounty [“Make the best point and click game”](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The game

- **Three painted rooms**, drawn entirely with canvas code (no image files, no network):
  deep maroon flesh, brass machinery, electric-cyan nerve light.
- **A nine-move puzzle chain**, designed backward from the ending: cut the Biolume Crystal
  from the Vocal Cord with the Dull Scalpel → grind it to Phosphor Powder in the Crusher →
  scoop Neural Acid with the Glass Tube → marry acid and powder into Ionic Bile → feed the
  Synapse Sensor → walk out through the Membrane.
- **Provably finishable.** All content is data (`game/src/world.js`); `node verify.mjs`
  explores every reachable state and proves a witness path to the ending, zero softlocks,
  and no unreachable room or item (27 states, witness in 9 actions).
- **Full adventure manners:** hover names on every hotspot, a held-item system with
  item-on-hotspot and item-on-item combinations, in-voice refusal lines for every wrong
  idea, a contextual HINT button, and progress saved to `localStorage`.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
# or serve game/ with any static file server and open game/index.html
node verify.mjs        # prove the game can be finished, with no softlocks
node main.ts           # build the hand-in dossier (MAKEFUN_OUTPUT_DIR to preview)
```

Screenshot scenes are deterministic: `game/index.html?shot=start|play|end&seed=1`.

## Layout

- `main.ts` — the hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `game/` — the playable game: `index.html` + ES modules under `src/`
  (`world.js` data & rules, `render.js` painted scenes, `main.js` loop, `shots.js` staged scenes)
- `verify.mjs` — the reachability solver / softlock proof
- `screenshots/` — real renders of the game's own code

MIT licensed (see `LICENSE`).
