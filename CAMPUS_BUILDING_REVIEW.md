# Campus building review

This is an incremental pass through the playable map. The old scores in docs/references/MASTER_REPORT.md describe earlier models. Always compare a current render with the dated references before treating a reported defect as current.

## First group

| Building | Implemented | Evidence and outstanding work |
|---|---|---|
| [G Block](reviews/G-Block-comparison.jpg) | East arrival, windows, canopy, planting, interactive vestibule | July 2025 loc8tiet frontage. Interior arrangement inferred. Check remaining elevations. |
| Kravings | [West entrance](reviews/campus-entrance.jpg), [dining hall](reviews/campus-hall.jpg), [counters](reviews/campus-shop.jpg), service yard | Local Kravings report, V24 1:10 and 2:30–3:15, V25 0:06, V26 7:50–8:05, SAT. First four signs and NIC supported. Last two are generic. Artwork, furniture spacing, side elevations and equipment positions estimated. No kitchen or staff rooms. |
| TSLAS | [South front](reviews/campus-tslas.jpg), [solar roof and porch](reviews/campus-roof.jpg) | DJI 0183 at 0:03 and preview 0181. Panel count, canopy pitch and planting approximate. Check rear and east sides, drive curve and approach levels. No playable interior. |
| Venture Lab | [Portal](reviews/campus-portal.jpg), [walkable atrium](reviews/campus-lab.jpg), suspended rooms, steel stair, galleries | Preview 0182 plus Venture Lab report contractor frames 29–31, 37–43 and 46–50. Room locations inferred. Stair, galleries, office fronts and meeting rooms are visual only. Verify level heights and circulation before opening upper floors. |

In the game press M and choose Kravings · Dining hall or Venture Lab · Atrium. For Kravings the main pedestrian route runs straight from the west steps to the east wall. At Venture Lab the centre opening leads between the tables. Check both directions with the effects switch on and off.

## Aerial index

[Campus sat, 16 September 2025](https://drive.google.com/drive/folders/19DAGlOFGcJ7tIt0rjYitT-W1pe_NcZXw) contains 13 DJI clips. Only the grid previews and a playback frame from 0183 were inspected for this pass. Short IDs are the last four digits before _D.MP4. These are leads for further review.

| Clips | What to check |
|---|---|
| 0176–0178 | Red campus podium, roof bays, screens, side-window spacing and roof openings |
| 0179–0181 | TSLAS and Venture Lab relationship, roof panels, driveway and planting |
| 0182 | Venture Lab portal, glass entrance and roof slope |
| 0183–0184 | TSLAS south frontage, terrace, planting and canopy |
| 0185, 0188 | Podium routes, cuts, parapets and stairs between blocks |
| 0186–0187 | Identify the pale and red buildings by matching footprint, adjacent roofs and street alignment before changing any model |

## Learning Laboratory walk-through

[Review the four locations together](reviews/podium-review.jpg). The models use the existing project reference packs and the corrected section scale in the master report. The drone preview index above is for follow-up roof verification.

| Map location | Implemented | Evidence and remaining work |
|---|---|---|
| Library doors, Library · Reading room, Library · Circulation | Two entrance frames, bag and book return areas, circulation desk, timber study pod, reading tables, shelves and six flights to the first landing | Library report, ground and first plans, panoramas L1–L3. Desk positions approximate. Upper galleries are scenery. West hall, enclosed offices and other floors remain unfinished. |
| CSED, CSED side doors, CSED · Atrium | Two entrances, white seating, corridor fronts, glazed galleries, concrete stair and landing | CSED report, ground plan and C1–C3. The wings beyond the tower footprint, labs and upstairs rooms remain unfinished. |
| LT Area, LT side doors, Lecture theatre A / B / C | Connected foyer and three raked seating banks, screens, lecterns, two stepped aisles per hall | Lecture theatres report, S1. Seat spacing, lighting and upholstery are estimates. Toilet and lift cores and upper theatres remain outside the playable model. |
| Waterbody Cafe | Reflective two-tier cladding and a single serving hatch with equipment | Lecture theatres report S5, architects’ 2019 photo 4448-194. Position follows the plan. Hatch direction inferred. Current operation and signage unconfirmed. |

Run `node tools/check-podium.mjs` after geometry changes. It checks baked data counts and samples the interior height rules for doorways, stairs and aisles. It uses stub furnishings, so also test in-game with full collision geometry. Run `node tools/bake.mjs` when the static shell changes.

## Central campus

See the [eight game views](reviews/central-review.jpg). Press M to jump to the named public spaces.

| Building | Implemented | Evidence and limits |
|---|---|---|
| Main Building | [Directorate reception](reviews/central-lobby.jpg), open entrance, desk, seating and lighting | Directorate tour. Desk angle, room depth and fittings estimated. Offices closed. |
| Streat | [Terrace](reviews/central-streat.jpg), three paired entrances, door hardware, mullions and canopy lights | July 2025 photograph. Position and fixtures approximate. Exterior only. |
| Main Gate | [Approach](reviews/central-gate.jpg), covered lane and marked supports | November 2024 aerial footprint. Post layout and lighting inferred. Old booths retained. |
| Auditorium | [East entrance](reviews/central-entry.jpg), [raked seating and curved stage](reviews/central-hall.jpg) | Undated gallery and November 2024 convocation. Estimated seat count and side walls. Later stage refit unresolved. |
| SBI Bank | [West elevation](reviews/central-bank.jpg), post office, ATM and branch signage | July 2025 frontage. Exterior only. |
| Health Centre | [Approach](reviews/central-clinic.jpg), [waiting corridor](reviews/central-desk.jpg) and two consultation rooms | Health Centre tour. Room dimensions estimated. Dressing room, dispensing area and annex closed. |

## Academic blocks

[Eight in-game views](reviews/academic-blocks.jpg) show B and C verandas, D and H exteriors, E and F approaches, and both courts. Press M to visit them.

| Blocks | Changes | Reference limits |
|---|---|---|
| B and C | Ground-floor veranda barriers, ramps, lighting, framed doors and noticeboards | B from the 2023 tour. C follows B by inference. The room sequence is unknown. |
| D | Blank east end of the west wing, ribbon windows and high square openings on the northeast wing | 2011 aerial. The present window pattern needs confirmation. Exterior only. |
| E and F | Walkable courtyards, west and north approaches respectively, gallery details and benches | OpenStreetMap outlines and July 2025 photos. Internal connections, finishes and planting are estimates. Upper galleries and rooms remain closed. |
| H | Door pulls, step edges and walking heights, service fittings and solar panel details | One undated entrance photo. West orientation inferred from the approach path. Exterior only. |

To check routes, collision boundaries and stair heights in the loaded Vite game, run `(await import('/tools/check-blocks.mjs')).checkBlocks(window.__s)` in the browser console.

## Remaining queue

1. Follow up the podium with aerial roof comparisons and the remaining interiors listed above.
2. Confirm the current auditorium stage and use of the older gate booths. Check the remaining gates.
3. TAN, Polytechnic, ELC and workshops. Check each wing separately against recent photographs. Record where a reference predates renovation.
4. Agira, Amritam, Prithvi, Neeram, Tejas, Vyan, Vyom, Vahni, Vasudha, Ira, Ambaram, Viyat, Dhriti, Pavani, Ananta and Anantam. Check screens, courts, arrivals and walkable room transitions. Retest N and M on any shared lighting change.
5. COS, OAT, Nirvana, FETE, sports areas, guest houses, housing, minor structures, perimeter and route seams.

For every entry retain an approach shot, an oblique or roof view, reachable interior shots, evidence date and confidence, and a list of inaccessible areas. Check shadow stability, ground contact, stair heights, ramps, doorway width and collision from both directions. Leave vehicles out of the scope.
