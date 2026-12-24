# EMBERVALE — Shards of the Sunken Crown ◆

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/desiirawati640-boop/embervale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/desiirawati640-boop/embervale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open-world adventure that runs in a desktop browser from its
own static files — no installs, no external assets, no network calls.
All art is drawn in code (Canvas 2D) and all sound is synthesized with
WebAudio. Built for the make.fun bounty "Make the best open world game".

The Sunken Crown shattered, and its five shards scattered across one big
vale: a wind shrine in the snow, a burning tower in the pines, a crystal
mine, drowned ruins in the marsh, and a lighthouse at the edge of the
sea. Cross the world on foot or by horse, brave its guardians, gather
moonpetals for the herbalist, and light the Crown Altar again.

## Play

Open `game/index.html` in any modern desktop browser, or serve the repo:

```sh
node serve.ts        # then visit http://localhost:8080
```

## Controls

| Input | Action |
|---|---|
| `WASD` / arrow keys | Move |
| `Shift` | Sprint (gallop on horseback) |
| Mouse click / `Space` | Sword swing |
| `E` | Talk · mount/dismount horse · take shard · use altar |
| `M` | World map |
| `P` / `Esc` / `?` | Pause / help |
| `N` | Mute |

## The world

- **One seamless vale** (5200×3800) with eight biomes — meadow, pine
  forest, snowfield, desert, crystal hills, marsh, coast and a lake —
  joined by dirt roads you can follow or ignore.
- **Landmarks to discover**: Embervale village, Wind Shrine, Ember
  Tower, Crystal Mine, Oasis of Bells, Sunken Ruins, Tidewatch
  Lighthouse, Lake Mirren and the Crown Altar, each announced with a
  banner and marked on your map once found.
- **A main quest with a route**: Elder Mira sends you after five Sun
  Shards (gold marker + distance + compass arrow), then north to the
  altar. A side quest (Sana's six moonpetals) rewards wandering.
- **Travel your way**: walk, sprint on stamina, or ride Bramble (village
  stable) and Dune (oasis) at a gallop with dust and hoofbeats.
- **Guardians**: slimes, wolves, skeletons, tide crabs and dune
  scorpions prowl the landmarks; swordplay, knockback, hearts and coins.
- **Living vale**: villagers with names and advice, market stalls,
  chimney smoke, drifting cloud shadows, a day/night cycle with lamps,
  minimap, full parchment world map, synthesized sound effects.

## Layout

- `game/index.html` — page shell and HUD
- `game/src/config.js` — places, people, roads, quest text
- `game/src/world.js` — biomes, scenery generation, collision
- `game/src/render.js` — all drawing: terrain, landmarks, creatures, maps
- `game/src/quests.js` — quest stages, targets, dialog
- `game/src/audio.js` — synthesized sound
- `game/src/main.js` — game loop, input, combat, interaction
- `main.ts` — hand-in program (copies `game/` + `screenshots/` to
  `/output`, writes `dossier.json` via `vendor/makefun-game.ts`)

Original code, names, art and sounds — no copyrighted IP.
