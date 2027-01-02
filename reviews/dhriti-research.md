# Dhriti Hall · PG-1 reconstruction notes

[Explore the floors, room and lift evidence](dhriti-study.html)

![Mirrored access from the two rooms](dhriti-pair.png)

**Confirmed by the user.** D Hostel (Neeram) and Dhriti share a layout. Viewed from the corridor toward the windows, the left twin room uses its right wall and the right twin room uses its left wall to access one shared washroom. The four residents share a single space with two bedroom entrances. The diagram shows connectivity. Wall offsets and bathroom dimensions are illustrative.

## What to build with confidence

The [TIET room inventory](https://campusconnect.thapar.edu/hostels/hostel/directory/dhriti-hall) explicitly counts 464 physical twin rooms and 928 beds. Air conditioning is standard. Two rooms share washroom and toilet facilities. That implies 232 room pairs if every room belongs to exactly one pair. The [general girls’ hostel page](https://www.thapar.edu/students/pages/girls-hostel) describes 928 double rooms in prose but lists 928 total capacity. Use the dedicated inventory. Both sources agree on four lifts with backup. No source examined gives their positions.

[Consort Builders’ completed PG-1 project](https://www.consortbuilders.com/projects/thapar-institute-of-engineering-and-technology) reports 220,135 sq ft, approximately 20,451 m², for the project. That is about 22 m² per bed across the whole project. It includes shared space and cannot be used as a bedroom area. The gallery is explicitly PG-1. The next project linked below it is PG-2, a different building.

### New visual evidence

Count thumbnails from the first row of the contractor gallery, omitting the header photo. I inspected frames 1–12 at gallery size. Their filenames begin with 20260330, which is consistent with 30 March 2026. I did not verify capture metadata or inspect the last frame.

| Frames | What is visible | Implication |
|---|---|---|
| 1–2 | Grey entrance frame, a dark freestanding monument with Dhriti Hall on the lower line, low flowers, pale glazing, grey end wall and separate low angled plinth | Resolves the earlier uncertainty about whether the name stone exists. The game only has a small English plate. Upper script needs a clearer view. |
| 3–6 | Long side with a clearly exposed switchback stair, cream zigzag parapet, black railings and stacked balconies. Yellow curtains below, staggered screens above. | Model full stair flights between levels. A straight run of balcony railings cannot reproduce that silhouette. Likely the outer east side based on the sequence from the front. Verify orientation before cutting slabs. |
| 7–10 | Recessed return, narrow repeated slots, service-side equipment, screened bays and a second view of an exposed stair | The rear is articulated. The angles do not identify shaft positions or prove how many unique stairs are visible. |
| 11–12 | North court, peach lounge low on the west far stack, then green, rose and blue. The corresponding nearer east stack has the same sequence. Grey base, narrow glazed doors, clipped raised beds with rounded ends and a dark-edged water feature. | West far is better supported than in the earlier report. Frame 11 plus the [campus court photo](../docs/references/dhriti-pavani/photos/campusconnect_2026_dhriti_courtyard_looking_north.jpg) support the alternating projections. Verify west near independently. |

## Floor study

The courtyard shows a taller base and eight upper levels. Only the south hall, ground-level west dining space and some upper projections have a supported use and location. The left and right designations below assume the observer is inside the court looking north. “Near” means nearer the south entrance.

| Level | Current game datum | West projection | East projection | Working rooms |
|---|---:|---|---|---:|
| Ground | 0.00 m, lobby +0.33 m | Dining along outer side | Mustard-curtained frontage, unknown use | 0 assumed |
| 1 | 4.25 m | Far, peach | Near, peach | 58 |
| 2 | 7.30 m | Near, blue? | Far, blue | 58 |
| 3 | 10.35 m | Far, green | Near, green | 58 |
| 4 | 13.40 m | Near, peach? | Far, peach | 58 |
| 5 | 16.45 m | Far, rose | Near, rose | 58 |
| 6 | 19.50 m | Near, green? | Far, green | 58 |
| 7 | 22.55 m | Far, blue | Near, blue | 58 |
| 8 | 25.60 m | Near, rose? | Far, rose | 58 |

All heights above come from [the game shell](../src/agira.js). The ceiling over the top occupied floor is at 28.65 m in the model. The projecting rooms have seven glazed divisions and a railed roof. Do not count the railing above a box as another lounge. The photo cannot establish that all boxes are TV rooms.

### Why 58 is plausible and how it could fail

If all bedrooms are on the upper eight levels and distributed equally, each has 58 rooms, 116 beds and 29 shared washroom groups. There is a second consistency check in the existing model. In the shared facade pattern, count the S and C bays as two possible room openings each. Exclude blind walls, slots and open stair links. The following is a **capacity test**, not a measured room schedule.

| Wing | Model edge indices | Candidate two-opening bays | Hypothetical displaced bays per floor | Twin rooms |
|---|---|---:|---:|---:|
| West | 1 and 19 | 7 + 7 | 1 lounge | 26 |
| North | 4 and 14 | 2 + 4 | 0 | 12 |
| East | 5, 8 and 9 | 4 + 2 + 5 | 1 lounge | 20 |

31 bays less two lounge positions gives 29 pairs. The correspondence is suggestive but the shell was modeled after several related halls. It already draws windows behind the projecting boxes. A balcony may serve a corridor, rooms may extend behind lounges, a stair may take a bay, or some bedrooms may be on the ground floor. The 8.15 m nominal two-opening frontage in the game implies roughly 4.08 m per opening before wall and service deductions. It is not a clear room width. The traced wing polygon is about 2,090 m² per level before the separate hall and projections. Nine identical plates would total about 18,813 m². The contractor area is larger. Do not stretch the building to fit it without knowing their measurement convention.

### Ground floor

- [Lobby looking west](../docs/references/dhriti-pavani/photos/campusconnect_2026_dhriti_lobby_looking_west.jpg). The south entrance is on the left. Carry two dark stone floor bands through the glossy pale tile field toward the west doorway. Preserve the unobstructed center. Use square ceiling coffers, suspended light strips, cream piers, three arched wall panels, a noticeboard, clock, wall fans and AC. Put grey and maroon sofas and red pots against the courtyard glass. The aisle between the entrance and the court should remain open.
- [Mess axis](../docs/references/dhriti-pavani/photos/campusconnect_2026_dhriti_mess_long_view.jpg) and [window side](../docs/references/dhriti-pavani/photos/campusconnect_2026_dhriti_mess_west_windows.jpg). Match square piers, deep transverse beams, longitudinal suspended lights, ceiling fans, wall-mounted AC, tall glazing with louvres and a side aisle. Use paired wood tables on white legs, mostly white shell chairs with occasional red chairs on splayed metal legs. Window context supports the west wing. Neither image fixes the serving line, kitchen or exact length.
- The directory lists an air-conditioned study space, TV lounge, gym, night café and laundry. Leave them unassigned. A curtain color is not enough to identify a room.

### Bedroom and shared washroom

The [empty-room image](../docs/references/dhriti-pavani/photos/campusconnect_2026_dhriti_empty_room_AI-retouched.jpg) appears edited. Use the arrangement and relative heights. Do not derive precise dimensions by counting tiles. Face the warm full-height curtains from the entry. On the left, place a low single bed, rust-colored side door, tall pale wardrobe and a window-side desk. On the right, place a grooved double wardrobe, desk and window-side bed. Each desk has a dark wheeled mesh chair. Keep the center clear even with a chair pulled out. The photo shows the right-hand room. The rust door on its left is the direct washroom entrance. The [D Hostel photo](../docs/references/neeram/photos/campusconnect_undated_room.jpg) shows the opposite handedness. Door swing, fixture arrangement and Dhriti balcony opening remain unconfirmed.

Build one shared module between the two bedrooms with separate doors and shared occupancy state. Leave the exact position along the common wall adjustable. The related [Vyom and Vahni study](../docs/references/vyom-vahni/REPORT.md) suggests grey stone-look tile, a white basin set into a dark counter, mirror, exhaust and separate shower and WC. Treat all as visual proxies.

### Vertical movement and corridors

- Four lifts with backup are confirmed. The project sources do not show a Dhriti lift threshold, manufacturer's plate, floor buttons or corridor walk. Neither all four in one lobby nor one per block can be verified.
- Both [Agira](https://campusconnect.thapar.edu/hostels/hostel/directory/agira-hall) and [Neeram](https://campusconnect.thapar.edu/hostels/hostel/directory/neeram-hall) explicitly distribute lifts across blocks. This makes distributed lifts a useful first test. Keep four independently movable shafts. Compare four dispersed cars with two paired banks. Do not anchor them to rooftop water tanks or exposed stairs.
- The project's [Neeram reference log](../docs/references/neeram/REPORT.md) points to a [corridor at 0m19s](https://www.youtube.com/watch?v=AFxF92JmQ1M&t=19s), [lounge at 0m17s](https://www.youtube.com/watch?v=AFxF92JmQ1M&t=17s) and [lift at 0m38s](https://www.youtube.com/watch?v=JRhZzxuWGq8&t=38s). These are previously logged comparisons, not verified Dhriti footage. Cream walls, colored doors with transoms, pale floors, small ceiling fixtures, steel lift doors and a dark surround are reasonable temporary materials. The [Vahni tour at 15m06s](https://www.youtube.com/watch?v=EvZCoGyHiJk&t=906s) is another comparison for the landing.
- For game behavior, share the N/M lift logic where feasible. Parameterize stops, shaft origin, orientation and call buttons. Test flush thresholds, reopening doors, floor indicators, and arrival at every modeled stop. Keep the corridor route independent of the lift ride.

## Existing model and changes to stage

Dhriti is record 10 in [agira.js](../src/agira.js), translated by (+205.35, +8.7) from a shared outline. Five other residences use that builder. The generic foyer already opens onto the court. The main wing polygon is solid. A playable Dhriti needs a separate collision and floor model before adding furniture. Restrict any replacement to id 10. Preserve the other five halls.

1. Test the lobby view against the photo, then the west mess and courtyard. Fix south stone proportions and outer stair silhouettes. Compare the west lounge color arrays with the observed sequence before changing the common builder.
2. Prototype a single typical floor, one mirrored room pair, a lounge and a lift landing. Check each door against a window bay. Leave space for pipes, stair returns and walls.
3. Resolve corridors and shaft anchors before duplicating floors. Keep placeholder room numbering internal. Validate 464 rooms and 928 separate bed positions only at building scale.
4. Check level transitions from the exterior, both turns of the U, shared washroom access, the ends of the corridors and return to the courtyard. Load detailed rooms nearby as in N and M.

## Highest-value missing evidence

A cropped floor directory showing the wing labels and lift symbols, one uninterrupted walk from the reception to a typical lift landing, a view down the corridor after exiting, and a view of the empty washroom showing the two doors and fixtures would resolve most layout questions. A second landing on a different floor would test the alternating plan. Omit faces, names and occupied-room information.

The [D Hostel reference log](../docs/references/neeram/REPORT.md) and [tour stills](../docs/references/neeram/photos/youtube_2023-24_inside_stills.jpg) support a straight corridor with transoms, a railed landing, and an upstairs gym likely over the entrance hall. Keep the gym location provisional. The [2024 TIET compliance file](https://www.thapar.edu/upload/files/Thapar%20SM%2030.09.2024.pdf#page=129) includes D Hostel certificates, without a verified room plan in the material located. The [2025 expansion approval](https://www.thapar.edu/upload/files/EC%20Letter%20for%20TIET25.pdf#page=2) mentions other hostels. It is not a source for Dhriti floor assignments.

The search covered the TIET directory, general hostel page, contractor records, image search, public video and social results, and the existing [combined study](../docs/references/dhriti-pavani/REPORT.md). I could not verify a public as-built drawing, current Dhriti room tour showing the whole route or lift plan. Older footage tagged PG may show the demolished residence. The [CCA drawings](https://www.cca.qc.ca/en/search/details/collection/object/508915) are historical material. They should not set the geometry of the present tower.
