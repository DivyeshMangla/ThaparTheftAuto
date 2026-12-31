# Thapar campus

The whole campus at real scale (1 unit = 1 metre), with the Learning Laboratory and the best-known spots in more detail.

Run `npm ci`, then `npm run dev`, and open http://localhost:5179.

## Deploy to Vercel

The Vite app now lives at the repository root. Import this repository into Vercel with the project root set to `./` (the default). Vercel uses `vercel.json` to run `npm ci`, build with `npm run build`, and publish `dist/`.

Research notes and source-preparation files remain in `docs/`, `data/`, `assets-src/`, and `tools/`. They stay available in the local project and are excluded from the Vercel upload by `.vercelignore`; `docs/` and `.claude/` are also excluded from Git by `.gitignore`.

| Key | Does |
|---|---|
| WASD, Shift, mouse | Walk, run, look |
| F | Fly (Space up, C down, Shift fast) and land |
| M | List of places to jump to |
| G | Clouds, reflections, dust and leaves on or off |
| 1 to 6 | Library viewpoints |

| File | What it does |
|---|---|
| `tools/campus.mjs` | Fits the traced map onto OpenStreetMap and writes `public/campus.json` |
| `src/campus.js` | Buildings, their styles, landmarks, gates, walls, places list |
| `src/landmarks.js` | The five places rebuilt from photos: main building, main gate, G Block, library entrance, Kravings |
| `src/agira.js` | Agira Hall (Hostel A), rebuilt from a photo, a tour video and the satellite roof |
| `src/paths.js` | Red cycle tracks, footpaths, and the tree and lamp strips beside them |
| `src/ground.js` | Draws the maps of roads, paving, courts and shade |
| `src/shaders.js` | Light, haze, long-range shadows, facades, ground, water, sky |
| `src/fx.js` | Clouds, reflections, dust, leaves |
| `src/geometry.js` | The Learning Laboratory in metres, from the architects' plan and section |
| `src/stone.js` | Stone and concrete |
| `src/main.js` | Trees, lawn, town, walking, flying, camera |
| `tools/bake.mjs` | Bounced light for the library. Run `node tools/bake.mjs` after changing `geometry.js` |
| `tools/plants.mjs`, `tools/fetch.py` | Prepare and download the scans |

**Guessed, not measured:** Agira Hall's west, north and outer east walls, its lounge boxes, lobby furniture and courtyard planting; the footpath along the north-south cycle track (the map shows none there), the 5.5 m width of the avenues, and the spacing of the avenue trees; the positions of Activity Space 1 and 2, the lecture hall foyer, the CSED door and the library bag racks; many facades and floor counts; tree species; every house outside the campus wall. For the five rebuilt places: the library door position, the exact spot and angle of the main gate, small signs and posters at Kravings, everything seen through its windows, and any side no photo shows.

A copy left in the background for 20 seconds draws only 8 frames a second, so it does not slow the one being played. Add `?full` to the address to turn that off.

Map data © OpenStreetMap contributors (ODbL). Building traces, trees and walls: Microsoft Student Chapter game repo (team 3), which has no licence, so get their written OK before release. Textures, sky and plants: Poly Haven, CC0. Photos were used for reference only and are not in this folder.
