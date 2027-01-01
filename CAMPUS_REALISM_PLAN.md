# Thapar campus realism plan

**Goal** — At walking height, a student should recognize a place from the approach, the way the ground meets the building, and the view through the entrance, even with the name hidden. From a roof, the grounds should still make sense as one connected campus.

Keep Three.js, the metre scale, surveyed footprints where available, existing landmark work, map jumps, walking, flying and playable interiors. Start with a believable dry daytime campus in Patiala. Pick a single season and sun angle from the reference set before authoring colors. Rain, night lighting, crowds and traffic simulation can follow once daylight works.

## 1. What is actually going wrong

[Open the six paired captures](reviews/campus-loading-comparison.jpg). Left shows early views using forced staged preparation. Right shows the same destinations after full preparation and the sharp-texture signal. Both were captured from the current project in headless Chrome at 960 × 600. These are diagnostic captures of two existing rendering paths. They do **not** show proposed upgrades, measure normal loading times or establish hardware performance.

| Place | What survives full loading | First visible change to make |
|---|---|---|
| Cycle track | Bright uninterrupted red ribbon, crisp white lines, identical lamp bases, obvious tree-to-lawn seams | Break up the paving edges, add root beds and dust, vary paint coverage where tyres cross it |
| [G Block](reviews/G-Block-comparison.jpg) | Large empty foreground, cars with slab bodies and pale disc wheels, windows that read as dark holes | Replace the nearest vehicles, build the apron-to-entry transition and give one window bay real depth |
| Kravings | Sign comes back, but steps read as black strips and the shop looks like a shallow set | Give the steps a lit front edge, model the door hardware and reveal a counter and seating behind angle-dependent glass |
| Main Gate | Crossing paint and barrier colors dominate, small fittings disappear | Build the drainage edge, paint wear, guard booth glazing, hinges and barrier base |
| Agira | Imposing architecture, very uniform red panels and stacks of near-spherical bushes | Show panel thickness, fasteners at eye level, shadows behind the screen and irregular clipped foliage |
| Nirvana boundary | Bright repeating fence grid and an abrupt shed-to-grass join | Give posts foundations, let mesh fade without shimmer and build a worn strip along the fence |

Older project renders also flag broad repeating patches at FETE, empty stretches of stone at the library, uniformly bright OAT steps and similar landscaping at different residences. Recapture these before changing them. The library's stone, deep fins and sheltered spaces are good internal benchmarks.

**Why the order matters.** White trunks and missing shop signs have a different cause from box-shaped cars. In `src/stage.js`, temporary opaque materials drop the color map and approximate the light without normal shadows or reflections. A white multiplier can become the entire surface. Even fully loaded, a smooth block with wheels still reads as a toy. Fix both paths and judge them independently.

## 2. Establish a repeatable test before changing the look

1. Create a versioned camera manifest from `window.__s.camp.places`, with location, position, orientation, field of view, sun, exposure, viewport and seed. Use `__goto` for arrivals and `__go` for fixed shots. Match the normal 1.65 m eye height. Lock field of view for comparisons and audit the current 58° and 62° changes between views.
2. Capture every destination once, plus near, approach and reverse angles for the pilot. Add short walking runs, quick turns, a flight over the campus and a teleport between distant districts. Freeze procedural movement for stills. Check adaptive resolution against the actual drawing buffer.
3. Record first interactive frame, +2 seconds, +10 seconds and settled frame. Exercise default, forced staged and parallel preparation. Log `__ready`, `__full` when emitted, and `__sharp`. Check texture requests and capture after a further rendered frame. A timeout is a failed case.
4. Build a reference board per district from `docs/CAMPUS_RESEARCH.md`, `docs/references/`, existing panoramas, building photographs, video frames and aerials. Match two or more eye-level angles per priority frontage, with a plan or overhead view for layout. Record date, source, camera direction, confidence and asset rights. Mark unseen details as inferred. Use original or licensed game assets. Keep reference imagery separate from runtime files.
5. Align each reference by horizon, door height, column spacing and vanishing lines. Overlay silhouettes, then compare in grayscale for light and shadow, then color for paint and planting. Preserve real regularity. Check a 1.7 m human proxy, a bike and a known doorway together before resizing architecture.

## 3. First playable milestone

Use three independent locations to build reusable parts. Bake no color correction specific to a single camera.

| Test | Work | Acceptance shot |
|---|---|---|
| G Block, first | One complete parking bay, one entrance, three adjacent window bays, one detailed car and one two-wheeler where references support it | Walk 35 m to the door, look across the car at wheel height, turn back from the canopy. Tyres touch pavement, windows have depth, entry reads in shade |
| Cycle track | One 60–100 m stretch with both verges, a path junction, lamps, five nearby trees and distant replacements | Walk and sprint both ways. No white startup strip, floating kerbs, obvious texture reset or sudden tree swap |
| Kravings | Full frontage and first visible interior layer, including ramp, rails, glazing and contact shadows | Approach head-on and at 45°, then move alongside the glass. Reflections shift, the space behind stays stable, lettering holds up |
| Existing control views | Library undercroft, Hostel N courtyard to room, Hostel M corridor to exterior, FETE aerial | Same exposure system preserves readable shade, exterior detail and continuous geometry while walking and flying |

Review the three pilots side by side with the originals and matched photographs. Cover the signs and ask someone familiar with campus to identify each view and point out what looks synthetic. Fix the most repeated criticism before spreading the parts across the map.

## 4. Shared systems in implementation order

### A. Keep the first frame recognizable

**Files** — `src/stage.js`, `src/main.js`, texture creation in `src/shaders.js` and the building modules.

- Preserve low-resolution base color, UV transforms, cutouts and sign artwork in fallback materials. Include map identity and relevant transforms in the material cache key. For textures still downloading, use a precomputed representative tint. Avoid white defaults for bark, signs and painted ground.
- Prioritize visible paths, trunks, nearest facades, signs and vehicles again after a map jump. Warm common programs first, then work within a measured frame budget. Avoid a long blocking compile on browsers without parallel compilation.
- Compare cold and warm loads in Chrome and Firefox. Require readable primary signs, correct ground colors and no disappearing walls throughout loading. Track startup time separately so hiding the whole scene behind a longer loader cannot count as success.

### B. Calibrate light and color once

**Files** — `src/main.js`, `src/shaders.js`, `src/fx.js`, `src/stone.js`, `tools/bake.mjs`, `tools/light.mjs`.

- Place temporary neutral gray, white plaster, red sandstone, asphalt, foliage, metal and glass samples in direct sun and open shade. Audit sRGB color maps, linear roughness and normals, and tone mapping in custom shaders. Confirm each color conversion happens once.
- Compare the current AgX grade with saturation, contrast and brightness adjustments neutralized. Use `?ev=`, `?ao=0` and `?fx=0` as controls. Tune sun/sky balance and exposure before adjusting individual paint. Preserve bright plaster texture, colored shade and the real reds of the track and screens.
- Check the existing 4096 shadow map over 190 m, roughly 4.6 cm per texel. Test tighter stabilized near coverage with the existing far pass. Inspect thin rails, screen shadows and tyre contact while moving. Use local baked occlusion for recesses and prop bases. Tune N8AO radius and intensity against halos and double-dark corners.
- Extend the library's baked-light approach selectively to static canopies, stair landings and deep corridors. Use simple light probes or vertex gradients for repeated bays. Blend exposure by enclosure and opening visibility, with gradual recovery on exit. Check N and M against the existing library-specific adaptation.
- Match sky, reflection direction and distant haze. Compare the cloud pattern with a quieter sky. Keep bloom, vignette, screen-space reflections, dust and drifting leaves subtle. Make glass and shade work with effects disabled.

### C. Give the ground thickness and history

**Files** — `src/ground.js`, `src/paths.js`, `src/campus.js`, `tools/campus.mjs`.

- Generate road edges, junctions, crossings, walkways, ramps and landscaping from shared boundaries. Trim overlaps at corners. Keep ground, collision, grass exclusion and prop placement on the same masks. Protect all doors and accessible routes.
- Use measured profiles where available. Prototype 10–15 cm kerb faces, dropped crossings, shallow channels and a 1–2% local crossfall only where they fit. Model transitions at drains, entry steps, expansion joints and paving changes. Avoid adding elevation across entire districts until thresholds are checked.
- Combine three scales of variation. Use 10–40 m masks for drainage, mowing and repairs, metre-scale tiles for aggregate and paving, and close normals for grit. Anchor UVs in metres, align patterns to construction direction and preserve tile scale under rotation.
- Put chips along exposed kerbs, dusty bands by verges, worn paint in wheel paths, compacted soil under trees and runoff at drain outlets. Maintain clean areas. Use a shared decal atlas with distance fading and depth bias. Check grazing angles for flicker.
- Replace FETE's broad patches with reference-shaped worn routes, grass density, field boundaries and dry zones. Verify from 2 m, a roof and high flight.

### D. Build a reusable architecture and material library

**Files** — `src/campus.js`, `src/landmarks.js`, `src/academic.js`, `src/blocks.js`, `src/central.js`, `src/sides.js`, `src/tan.js`, `src/geometry.js`.

- Catalog existing Poly Haven textures and custom materials. Standardize plaster, brick, concrete, sandstone, pavers, red screen metal, aluminum, painted iron, glass, rubber and timber. Each entry carries real tile size, base color, normal strength, roughness, weather masks, fallback color and license.
- Start with shared 2K tiling sets at about 512 texels/m on walk-up surfaces and 256 texels/m on secondary walls. Reserve higher density for lettering and touch points. Pack compatible masks, use mipmaps and test compressed textures before broad rollout. Keep large-scale tint independent of repeating detail.
- Make repeatable window, door, canopy, plinth, stair, railing, parapet and AC assemblies. Give near edges small bevels where highlights catch. Prototype 8–20 cm reveals and 2–8 mm trim bevels, then correct against photos. Use trim sheets or normals for detail below a pixel.
- Layer a window from sill and drip edge through reveal, frame, seal, glass and interior. Use local environment reflections, roughness and angle-dependent reflectance. Show actual rooms where playable. Elsewhere use shallow recesses with blinds or parallax interiors at suitable distances. Preserve the same occupancy pattern at every distance.
- Attach AC units with brackets, grilles, insulated lines, condensate outlets and plausible runs to service shafts. Add conduit, rain pipes, recessed lights, coping and roof equipment only where supported. Tie streaking to actual outlets and ledges. Vary maintenance by building and exposure.
- Give landmarks authored silhouettes from every side. Upgrade generic buildings by construction family. Keep rhythm and window counts from references, including side elevations and backs visible from hostel rooms.

### E. Rebuild planting from the ground up

**Files** — `src/trees.js`, `src/main.js`, `src/nirvana.js`, `src/anantaGarden.js`.

- Keep the seeded placements and identify specimen trees that define particular views. Start with three crown shapes and two age classes for each common species. Vary branching height, lean, bark scale, gaps, dead branches and lower canopy shade. Preserve formal rows where present.
- Add root flare, soil rings, dry leaves in sheltered pockets and occasional guards. Shape clipped hedges as connected masses with broken edges. Give palms drooping older fronds beneath newer growth. Restrict grass to soil and use sparse tufts at the boundary.
- Replace conspicuous flat distant crowns with multi-angle impostors or low-poly branch clusters matched to the near tree's width, brightness and shadow. Test the current nearest-tree cap around dense stands. Use projected size, a minimum hold time and different entry/exit thresholds to stop repeated swaps.
- Keep leaf coverage stable through mip levels. Vary wind by branch stiffness with one shared wind direction. Check the view from a hostel balcony as well as the pavement.

### F. Restore human scale and everyday use

- Start with a compact car, hatchback, scooter, motorcycle, commuter bicycle and rack. Use original or licensed models with shaped wheel arches, tyre sidewalls, dark wheel wells, glass, interior silhouettes, mirrors, lights and contact shading. Give each three levels of detail. Fix wheel radius, axle placement and ground contact before adding variants.
- Build site furniture in groups. At a gate use booth fittings, barrier motor, bollards and signage. At a canteen use menu boards, stacks of trays, bins and chairs. At a hostel use cycle stands, notice boards, entry mats and benches. At workshops use service doors and loading areas. Place only what fits the reference and clearances.
- Define parking slots, seating areas and no-spawn polygons around ramps, crossings, stairs, doors and lifts. Seed variations by place so objects stay put. Keep ceremonial plazas open where the campus is open.
- After the static scene passes, test small groups of walking students, seated pairs and cyclists on selected routes. Use natural stride speed, foot placement and varied pauses. Cull or simplify by distance. Keep this optional until navigation and performance are reliable. Poor animation would undo the scale improvements.

### G. Connect exterior and interior detail

**Files** — `src/halls.js`, `src/agira.js`, `src/courts.js`, `src/anantam.js`, `src/anantaCourt.js`, `src/hostel*.js`, `src/undercroft.js`, `src/cos.js`.

- Keep structural shells visible independently of furniture. Use doorway, floor and corridor visibility for detailed props. Preserve the outside view through glass, stairs and open courts. Test from across the court, inside the lift, behind an open door and during fast floor changes.
- Hostel N first, then M. Trace the entire arrival from path through lobby, lift or stairs, corridor, room and washroom. Check threshold heights, floor seams, skirting, wall thickness, door swing, latch, hinges, switches, sockets, ceiling fixtures and daylight falloff. Keep grass and exterior props out of rooms.
- Create a small set of room arrangements within verified bed and desk positions. Add mattress seams, fabric folds, varied curtains, books, cables, bags and storage. Tie objects to surfaces and retain the same arrangement on re-entry. Use separate tile, fixture, drain and mirror treatments for washrooms. Keep personal information fictional.
- Match each hall's real screen pattern, entry sign, paving, planting and maintenance. Reuse components underneath. Audit nearby common rooms and mess spaces against their own photos. Treat inaccessible buildings as exterior and visible interior work until layouts and playable routes are established.

## 5. Campus rollout and coverage

Create a checklist from **every** map destination and a grid of 100 m squares covering the playable bounds. Assign each square a district, owner, evidence level, before/after shots, open defects and status. Walk connecting routes and inspect unnamed edges too. A finished landmark does not close its surroundings.

| Wave | Area | Distinctive work and check |
|---|---|---|
| 1 | G Block, cycle track, Kravings | Finish the pilot and extract shared kits. Keep an independent reference image for each |
| 2 | Main Gate, arrival roads, Main Building, central lawns, parking | Gate hardware, painted kerbs, road intersections, planted medians, parked transport, identity signage. Walk from outside to the central approach |
| 3 | Academic blocks, TAN, TSLAS, Venture Lab, Polytechnic, workshops and side buildings | Distinguish old plaster from newer cladding, shaded corridors, service yards and rooflines. Inspect front, side and rear |
| 4 | Library, podium, ramps, spiral stair, undercroft and adjacent plazas | Preserve the stone work, refine joint scale, shade transitions, handrails, expansion gaps and contact at column bases. Walk sun to shade to sun |
| 5 | Ananta N, Anantam M, other hostels and courts | Complete N and M routes, then hall-specific approaches, courts, gates and balcony views. Verify repeated facades stay coherent at distance |
| 6 | COS, Streat, food outlets, bank, Waterbody Cafe and pool | Sign hierarchy, counters, seating, shaded queues, water depth, edge coping and reflections. Check reflected objects at screen edges |
| 7 | Nirvana, FETE, OAT, sports grounds, activity spaces | Natural lawn transitions, stage and tread edges, worn field lines, nets, path borders, fence detail and seating. Review from ground and above |
| 8 | Perimeter, minor paths, utility plots, background buildings and horizon | Join materials at district seams, fill conspicuous skyline gaps using evidence, check distant tree silhouettes and roof detail. Fly the boundary in both directions |

## 6. Keep it playable in the browser

These are proposed targets. Name the test machines and measure the existing build before locking budgets. The frame counters on the capture sheet are unsuitable for benchmarking.

| Check | Initial target | How to verify |
|---|---|---|
| Standard desktop, 1080p | Aim for 60 fps with 95th percentile frame time ≤20 ms | Three warm runs of the same 90-second route, fixed render resolution, log median, p95 and p99 |
| Integrated graphics, 720p | Aim for 30 fps with p95 ≤40 ms | Repeat in reduced preset with shadows, foliage and reflection costs recorded |
| Startup | Maintain or improve baseline first interaction and settled times while fixing missing colors | Five cold and warm loads per browser, same network profile, report median and worst |
| Stability | No repeatable stalls over 100 ms on a warmed walk, no persistent memory growth on repeated loops | Log long frames, shader compilation, draw calls, triangles, active textures and estimated GPU bytes over three circuits |
| Visual continuity | No white surfaces, blank primary signs, detached tyres, wall gaps, flickering layers or conspicuous swaps | Review early and final captures plus walking video at normal speed and frame by frame around transitions |

**Cost controls**

- Profile geometry, foliage overdraw, shadow passes, materials and postprocessing separately. Measure complete frames including all passes. If the baseline misses targets, rank the most expensive passes before raising density.
- Begin with 40–60 m render cells. Instance repeated assets within cells, merge compatible static parts, share materials and atlases, and keep interactive doors and lifts independent. Cross-check shadow casters and visible-through-window objects when culling.
- Prototype near detail inside 15 m, simplified assemblies at 15–60 m, baked facade detail at 60–180 m and skyline masses beyond. Choose final transitions by projected size. Keep landmark silhouettes, entrances, paint, trunk positions and window rhythm consistent across levels.
- Preload the next cells along movement and prioritize destination essentials on a jump. Recycle props and dispose of unused GPU resources. Avoid creating unique textures or lights per room. Reduce reflection updates, shadow distance and grass density first on lower presets. Keep essential signs, ground materials and building shells on every preset.
- Put each new system behind a temporary switch. Track the visual gain and cost of each change. Retain an easy rollback until every district using it passes.

## 7. Schedule and release gates

Rough planning ranges for one experienced developer with environment-art support as needed, assuming existing footprints and usable licensed assets. Re-estimate after the pilot using actual cost per facade, 100 m of road and hostel room type. These are person-days, excluding original survey work, fully playable interiors for additional buildings and animated crowds.

| Order | Work | Effort | Exit condition |
|---|---|---:|---|
| 1 | Camera tooling, baseline and references | 2–4 | Repeatable captures and a coverage list |
| 2 | First-frame fixes, color, shadows and exposure | 4–7 | Early and settled views agree on surface identity. Controls stay readable |
| 3 | Three pilots and first shared assets | 8–15 | All three pass the walk tests and photo review within agreed budgets |
| 4 | Remaining shared kits, vegetation, visibility and asset streaming | 8–15 | Kits work in a second district without per-camera fixes |
| 5 | District waves 2–8 including N and M polish | 25–50 | Every destination and connecting grid square reviewed, exceptions documented |
| 6 | Cross-browser tuning, collision and final review | 4–8 | Repeatable performance report and no unresolved traversal or rendering blockers |

**Total planning range** — 51–99 person-days. First decision point after 14–26 person-days, when the three pilots can be judged in motion. A smaller first delivery can stop at G Block once the shared loading and lighting work is in place.

For each wave, run `npm run build`, run `node tools/check-hostels.mjs` for hostel or shared movement changes, and test the built app. Verify walking, sprinting, stairs, ramps, map jumps, flying, doors and lift interactions. Compare the previous wave's cameras too. Save a short change log, paired captures, test machine details, measured costs and remaining inferred areas.

**First implementation ticket** — reproduce the cycle-track and Kravings failures in the capture harness, preserve their color maps during staging, and rerun the six comparisons. Then build G Block's parking-to-door walk as the quality bar for the rest of campus.
