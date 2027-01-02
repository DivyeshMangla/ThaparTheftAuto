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

## Park, events, residences, sports and TAN

The M menu contains the new views. The images below are captures of the playable map.

| Views | Changes | Evidence and limits |
|---|---|---|
| [Nirvana, FETE, OAT and COS](reviews/venues.jpg) | Granite terrace details, circular garden edging, east walk with flags and mesh, pink stage fins, red steps, inset lights and five shops between the fixed stair arches | Local park reconstruction, sports report July 2026, COS plans and 2023 stage view. Shop order and fixture positions estimated. Festival tents and stages are temporary and omitted. |
| [Residence approaches and lobbies](reviews/residences.jpg) | Agira, Neeram, Vyom, Vahni, Dhriti and Pavani use the shared lobby. Amritam, Prithvi and Vyan have reception furniture and boards. Tejas, Ira, Ambaram and Viyat have new arrivals. Vasudha has garden shelters and signs at G and E. Ananta and Anantam have arrival, lift and stair details. | Hall reports, tours and 2024 aerials. Common furniture, forecourt positions and section heights are approximate. Tejas garden steps rise from the terrain. No additional bedrooms or upper floors opened in this pass. |
| [Sports grounds](reviews/sport-review.jpg) | Indoor badminton hall, basketball, volleyball, four synthetic and four old concrete courts, pool, football, track and cricket. | Local sports report with 2024 aerial measurements and 2023 to 2026 photos. Props, field surfaces and the hall entrance use inferred dimensions. The swimming pool is a visual feature. |
| [TAN ground floor](reviews/tan.jpg) | Walkable lobby, central corridor, two 91-seat rooms, two 120-seat rooms and two 72-seat tutorials. | Ground plan and 2013 room photos. Adapted to the existing shell. Row spacing, finishes and room names estimated. Upper auditorium, service rooms, lifts, stair access and other entrances still need work. |

In the loaded Vite page from the default starting position run `(await import('/tools/check-tour.mjs')).checkTour(window.__s)` to check ground routes and map destinations. Also run `node tools/check-hostels.mjs` after lift or stair changes.

## Dhriti Hall interior

[Floor study](reviews/dhriti-study.html) and [source notes](reviews/dhriti-research.md) cover the ground floor, levels 1–8, the twin-room arrangement and lift evidence. The 58-room floor is a capacity hypothesis. No verified lift coordinates or floor plan are available. [In-game views](reviews/dhriti-interior.jpg) show the playable reconstruction. Choose Dhriti · Twin room or Dhriti · Mess on the map. E operates a door. Inside a lift, E moves up one level and R moves down one. Each two-bedroom pair shares a washroom through mirrored doors. The game uses four lifts, two staircases and 58 twin rooms on each residential floor. Room numbers, dimensions, circulation and amenity locations are estimates. Run `node tools/check-dhriti.mjs` to check access.

## Exterior review

The current scope is the exterior and public approaches. Other interior checks are deferred. Keep Nescafé out until the G Block outlet has its own photographs.

### N and M, roads, Kravings and landscaping

[Matched views](reviews/campus-comparison.jpg) show the previous build on the left and the revised build on the right. [Additional exterior views](reviews/campus-exteriors.jpg) show the other approaches.

- Ananta uses a single mask per screen bay to avoid two patterns interfering at oblique angles. The glazing, panel divisions and drip edges are behind or around that plane. Anantam has folded fin edges and inset glazing within the existing tower openings. Panel depths and fastening details are estimated. Check both halls at walking height and in motion.
- The [Kravings references](docs/references/kravings/REPORT.md) support red paving at the entrance, a pale roof and a separate open tank yard. The pitch, pipework, four table positions and outdoor furniture are interpretations. Keep all three approaches to the steps and ramps clear.
- Kerb segments follow road widths. Drain intervals, lamp fittings, edge paint and directional cycle markings are illustrative. Campus · Cycle avenue and Campus · Avenue crossing are useful map views for checking them. Ground contact uses the shared occlusion map. Shrub clusters avoid the designated clear areas.

- [ELC and workshops](reviews/workshop-elc.jpg) and [service court](reviews/service-court.jpg). The [reference report](docs/references/workshop-elc/REPORT.md) identifies the July 2025 south fronts, the drinking station, the pale gate and green gantry. The November 2024 entrance frames show the planted path before the sign was fitted. The model includes the later sign. Dimensions, planting density, power spans, lights and exact gate position are estimates. Use the Workshops · Portal, ELC · Entrance and ELC · Service court map entries to inspect them.
- [Polytechnic, Tejas, Ambaram and Viyat](reviews/academic-check.jpg). The entrance stairs, south glazing, projecting colored bays and ground screens are in place. Remaining faces need separate comparisons.
- [Guest House, housing and gate approaches](reviews/exterior-review.jpg). The courtyard and towers follow the aerial outlines. Gate fixtures and building finishes are approximate.

## Remaining queue

1. Follow up the podium with aerial roof comparisons and the remaining interiors listed above.
2. Confirm the current auditorium stage and use of the older gate booths. Check the remaining gates.
3. Check the Polytechnic west side, workshop north and west walls, and ELC north side against new photos when available. Follow up the TAN upper floors. Record where a reference predates renovation.
4. Verify hostel interiors, furniture layouts and upper floors against additional sources. Retest N and M on any shared lighting change.
5. Guest houses, housing, minor structures, perimeter and route seams. Check the sports perimeter and COS shop interiors against further photographs.

For every entry retain an approach shot, an oblique or roof view, reachable interior shots, evidence date and confidence, and a list of inaccessible areas. Check shadow stability, ground contact, stair heights, ramps, doorway width and collision from both directions. Leave vehicles out of the scope.
