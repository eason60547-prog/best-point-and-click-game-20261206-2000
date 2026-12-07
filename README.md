# best-point-and-click-game-20261206-2000

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/eason60547-prog/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/eason60547-prog/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

**The Last Light of Gull Rock** — a complete, original point-and-click adventure game.

You are Wren, a young keeper arriving at a storm-battered lighthouse on Gull Rock. The lamp has been dark for three days, and the old keeper, Mara, is missing. Explore three hand-painted scenes — the Cliff Path, the Lighthouse Door, and the Lamp Room — talk to Old Tom the fisherman (who remembers everything you have done), collect an oil can, a brass key, a Fresnel lens and a box of storm matches, and solve the inventory puzzles to light the great lamp and bring the boats home.

## Run it

Serve `game/` with any static server and open it in a desktop browser:

```sh
cd game
python3 -m http.server
```

Then open http://localhost:8000 in Chrome. No build step, no network requests, no install — everything the game needs is a file under `game/`.

## How to play

- **Click** anywhere to walk there. Click a person or a glowing hotspot to walk over and interact with it.
- **Talk** to Old Tom: he gives you Mara's spare key and his advice changes as you make progress.
- **Collect** items by clicking them. Click an item in the inventory strip to select it, then click a hotspot to use it on that thing.
- **Solve the lamp**: oil first, then the lens, then a match. Wrong combinations get a sensible answer, never silence.
- Light the lamp to win.

## Layout

- `game/index.html` — the page; loads the game as ES modules.
- `game/src/main.js` — bootstrap, mouse input, the game loop, screenshot staging (`?shot=`).
- `game/src/state.js` — the game state and the item catalogue.
- `game/src/scenes.js` — the three scenes and their hotspots.
- `game/src/render.js` — everything drawn on canvas: painted scenes, characters, hotspots, inventory, dialogue, title and win screens.
- `game/src/inventory.js` — the inventory strip and slot hit-testing.
- `game/src/dialogue.js` — the dialogue queue.
- `game/src/puzzles.js` — what happens when you use things; Old Tom's memory.
- `game/src/audio.js` — tiny WebAudio blips (no audio files).
- `main.ts` — the make.fun hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
- `vendor/makefun-game.ts` — make.fun's dossier library, copied unchanged from the competition kit.
- `screenshots/` — four real renders of the game running in headless Chrome.

Entered on [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) — referral code `mz84a1xs`.
