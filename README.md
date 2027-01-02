# Thapar campus

The whole campus at real scale (1 unit = 1 metre), with the Learning Laboratory and the best-known spots in more detail.

Run `npm ci`, then `npm run dev`, and open http://localhost:5179.

The default 2K preset renders within 2560 × 1440, preserving the window aspect ratio. Use [adaptive mode](http://localhost:5179/?quality=adaptive) for lighter graphics or [the comparison preset](http://localhost:5179/?quality=control) for original shading at the same resolution. An explicit `dpr` parameter selects adaptive unless a quality mode is also specified.

[All 17 residence markers](reviews/signs/completed.jpg) · [Signage comparison](reviews/signs/changes.jpg) · [Rendering study](reviews/render-study/PLAN.md)

## Campus reviews

See the [building review](CAMPUS_BUILDING_REVIEW.md) and [realism plan](CAMPUS_REALISM_PLAN.md). Keep selected screenshots in `reviews/` and put temporary captures in `.local-review/`. The browser checks also write ignored captures to the project root.

## Deploy to Vercel

The Vite app now lives at the repository root. Import this repository into Vercel with the project root set to `./` (the default). Vercel uses `vercel.json` to run `npm ci`, build with `npm run build`, and publish `dist/`.

Research notes and source-preparation files remain in `docs/`, `data/`, `assets-src/`, and `tools/`. They stay available in the local project and are excluded from the Vercel upload by `.vercelignore`; `docs/` and `.claude/` are also excluded from Git by `.gitignore`.

| Key | Does |
|---|---|
| WASD, Shift, mouse | Walk, run, look |
| F | Fly (Space up, C down, Shift fast) and land |
| M | List of places to jump to |
| E | Open or close the door you face, or go up one level inside a hostel lift |
| R | Go down one level inside a hostel lift |
| G | Clouds, reflections, dust and leaves on or off |
| 1 to 6 | Library viewpoints |

| File | What it does |
|---|---|
| `tools/campus.mjs` | Fits the traced map onto OpenStreetMap and writes `public/campus.json` |
| `src/campus.js` | Buildings, their styles, landmarks, gates, walls, places list |
| `src/landmarks.js` | The five places rebuilt from photos: main building, main gate, G Block, library entrance, Kravings |
| `src/agira.js` | The tower design shared by Agira (A), Neeram (D), Dhriti (PG 1) and Pavani (PG 2) |
| `src/courts.js` | The older courtyard hostels: Amritam (B) and Prithvi (C) |
| `src/anantam.js` | Anantam Hall (M) |
| `src/hostelPlan.js` | N and M tower footprints, room types, paired baths and level assignments |
| `src/hostelKit.js` | Hostel furnishings, walls, collision and stair heights |
| `src/hostels.js` | Instanced interiors, room labels, doors, lift controls and map destinations |
| `src/hostelRooms.js` | Close-up room meshes, fabric folds, study furniture, bathroom fixtures and local surface shading |
| `src/hostelAmenities.js` | Dining place settings, weight racks and gym benches shared by the two residences |
| `src/nirvana.js` | Nirvana Park with its boundary fence, and the edges of the FETE ground |
| `src/oat.js` | Open Air Theatre: stage, stepped seating, walkway and both ramps |
| `src/tan.js` | TAN Building |
| `src/undercroft.js` | Under the library podium: pool and Waterbody Cafe, library and CSED doors, lecture pavilions, activity spaces, spiral stairs |
| `src/cos.js` | COS: shopping arcade, Cultural Street upstairs, stairs and bridge to the OAT |
| `src/trees.js` | Grows the five tree types in code (neem, mango, tall eucalyptus/poplar, mast tree, frangipani) |
| `src/paths.js` | Red cycle tracks, footpaths, and the tree and lamp strips beside them |
| `src/ground.js` | Draws the maps of roads, paving, courts and shade |
| `src/shaders.js` | Light, haze, long-range shadows, facades, ground, water, sky |
| `src/fx.js` | Clouds, reflections, dust, leaves |
| `src/geometry.js` | The Learning Laboratory in metres, from the architects' plan and section |
| `src/stone.js` | Stone and concrete |
| `src/main.js` | Trees, lawn, town, walking, flying, camera |
| `tools/bake.mjs` | Bounced light for the library. Run `node tools/bake.mjs` after changing `geometry.js` |
| `tools/plants.mjs`, `tools/fetch.py` | Prepare and download the scans |

### Exploring the residences

Press **M** and choose an Ananta or Anantam entry marked Inside, Single or Twin. Face a door at close range to see its label and control hint. The two lift cars on a floor transfer you one level per keypress, including roof access. Doors keep their state until reload.

The [N directory](https://campusconnect.thapar.edu/hostels/hostel/directory/ananta-hall) lists 379 bedrooms and the [M directory](https://campusconnect.thapar.edu/hostels/hostel/directory/anantam-hall) lists 1,263. The game uses these room-type totals. Floor assignments, room numbers, shared bathroom connections, service areas and stair routes are game reconstructions. M retains all six modelled towers with compass labels regardless of construction phase. The 985 residential bathroom units assume one per private room or per pair sharing.

Run `node tools/check-hostels.mjs` to check the inventory, room corners, door collision, stair heights and walking paths from the lift on each floor with doors open. This checks the generated plan. It cannot establish correspondence with as-built floor plans.

**Guessed, not measured:** that the block beside the pool is the Waterbody Cafe, and its counter and signs; which rooms are the activity spaces; where the library's bag racks stand; the size, number and position of the benches under the library steps; which kind of tree stands where; the order of some COS shops and its rear walls; the south, east and west walls of the TAN Building and everything inside it; the exact line of the OAT's patterned ramp; the back and outer walls, lobbies and courtyard planting of the hostels; all of Pavani Hall's look (no photo found, so it copies Dhriti's); the Punjabi and Hindi on Dhriti's and Pavani's stones; the word hidden by a branch in Prithvi's motto; Anantam's deck west of the centre tower and the back of its western towers; at Nirvana, the exact fence line, where the dark fence starts and ends, the hut's position and all heights; the shapes of the bare patches on the FETE ground; the footpath along the north-south cycle track (the map shows none there), the 5.5 m width of the avenues, and the spacing of the avenue trees; the positions of Activity Space 1 and 2, the lecture hall foyer, the CSED door and the library bag racks; many facades and floor counts; tree species; every house outside the campus wall. For the five rebuilt places: the library door position, the exact spot and angle of the main gate, small signs and posters at Kravings, everything seen through its windows, and any side no photo shows.

A copy left in the background for 20 seconds draws only 8 frames a second, so it does not slow the one being played. Add `?full` to the address to turn that off.

Map data © OpenStreetMap contributors (ODbL). Building traces, trees and walls: Microsoft Student Chapter game repo (team 3), which has no licence, so get their written OK before release. Textures, sky and plants: Poly Haven, CC0. Photos were used for reference only and are not in this folder.
