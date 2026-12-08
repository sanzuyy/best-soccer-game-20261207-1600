[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/sanzuyy/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/sanzuyy/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# Sunset Strikers

An original 5-a-side soccer game built for the make.fun best soccer game bounty. Ember Strikers (red) host Azure Comets (blue) in a 90-second cup tie under the floodlights: striped pitch, two goals, a live scoreboard and clock, and a full-time whistle.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit http://localhost:8080). No network, no build step — every file the game loads lives under `game/`.

- **WASD / Arrow keys** — move your player (the gold ring marks who you control; control passes to the Ember player nearest the ball)
- **SPACE** — shoot at goal
- **Click** — pass toward the cursor
- **SHIFT** — sprint
- **P** — pause, **R** — restart at full time, **M** — mute

The match: press SPACE to kick off, score more than Azure before the 90-second clock runs out, and the full-time screen shows the result and shots on target. Goals trigger a banner, confetti and a crowd cheer; keepers dive for loose balls and defenders close you down.

**How to play:** dribble with WASD toward the blue goal, hold SHIFT to sprint past a defender, then tap SPACE to shoot — aim for the corners. Click near a teammate to pass instead of shooting into a crowd.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — tiny static server for local play
- `game/index.html` — the page shell
- `game/src/config.js` — tuning constants, palette, team rosters
- `game/src/input.js` — keyboard and mouse input
- `game/src/physics.js` — ball and player movement, trapping, goals
- `game/src/ai.js` — teammate and opponent decisions, keeper positioning
- `game/src/match.js` — score, clock, kickoffs, full time
- `game/src/render.js` — stadium, pitch, players, HUD and screens
- `game/src/audio.js` — synthesized WebAudio sounds (kick, whistle, crowd cheer)
- `game/src/shots.js` — the staged screenshot scenes behind `?shot=start|play|goal|end`
- `game/src/main.js` — boot and the game loop
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — 4 real renders of the game (title, mid-match attack, goal, full time)

## License

MIT — see `LICENSE`.
