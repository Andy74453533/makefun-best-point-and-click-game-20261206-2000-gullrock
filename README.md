[![make.fun — best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Andy74453533/makefun-best-point-and-click-game-20261206-2000-gullrock/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Andy74453533/makefun-best-point-and-click-game-20261206-2000-gullrock/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gullrock

A point-and-click adventure for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

You are **Wren**, apprentice keeper of Gullrock Lighthouse. A storm is an hour
out, the great lamp is dark, and the ship *Merryweather* is running for the
rocks. Old **Bram** can no longer climb the stairs — the night is yours.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step — every file the game loads lives under
`game/`.

- **Click a glowing spot** to walk over and use it. Wren walks there first,
  then acts.
- **Talk to Bram** — he remembers what you have done, and his advice changes
  as the night goes on.
- **Pick up the brass key and the oil can**, unlock the tower door, climb to
  the lamp room, find the flint, oil the wick, and strike a spark.
- **Inventory** (bottom strip): click an item to hold it, then click a spot
  to use it there. Keys `1–5` pick items, `Tab` cycles the glowing spots,
  `Enter` uses the focused one, `Esc` closes dialogue.

## The game

- Two painted scenes: the keeper's cottage (fireplace, storm window, logbook)
  and the lamp room (the great lamp, the *Merryweather* in the rain).
- A three-step puzzle solved from the story — key, oil, spark — not by
  combining everything with everything.
- An NPC who remembers: Bram's lines change after you take the key, take the
  oil, unlock the door, and light the lamp.
- Synthesized sound (Web Audio, no audio files): pickups, the old door, the
  pour, the spark, and the lighting fanfare.
- Screenshots in `screenshots/` are real renders of this game's own code,
  taken in headless Chromium (`?shot=cottage|lamp|lit|title`).

## Layout

- `game/index.html` — the page
- `game/src/config.js` — stage size, palette, geometry
- `game/src/state.js` — game state, inventory, flags
- `game/src/dialogue.js` — every spoken line, including Bram's memory
- `game/src/scenes.js` — the two scenes and their hotspots
- `game/src/render.js` — the painted scenes, characters, inventory, dialogue
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized sound
- `game/src/shots.js` — staged screenshot states
- `game/src/main.js` — boot and the game loop
- `main.ts` — the make.fun hand-in program (copies `game/` + `screenshots/`,
  writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's library, unchanged

## License

MIT — see [LICENSE](LICENSE).
