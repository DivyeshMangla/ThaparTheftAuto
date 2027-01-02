# DailyDiff campus review

[Open the interactive comparison](index.html) in a browser. Search by name or select a pin. Each record shows its nearest game destination and estimated coordinates. Expand the floors for room counts. Mark individual records Approved, Hold or Skip and export campus-decisions.json to share your selections. Decisions stay local and never update the game automatically.

**Pending approval.** The [playable map](https://campus.dailydiff.workers.dev/) describes itself as a fan project with accuracy limitations. The [public index](https://campus.dailydiff.workers.dev/data/index.json) snapshot is version 3219c141b2. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Treat these as leads. Check attribution and reuse terms before distributing any derived data.

## What the flights showed

Links open the observed camera positions. Labels and cutaways require selecting the destination in the site's menu.

| Stop | Evidence from the model | Proposed decision |
|---|---|---|
| [Nirvana P065](https://campus.dailydiff.workers.dev/#f,0.4,-317.3,102.7,0.711,-0.560) | Pond with a fountain, curved red edging, a light path and dense trees. L004 names reeds and cannas. L001–L003 identify the pond, mound and jet. | **A** Add small groups of reeds and cannas along existing planters. Preserve our island, fountains, paths and shoreline. Check for clipping from the footpath. |
| [OAT P066](https://campus.dailydiff.workers.dev/#f,-394.3,-86.0,65.3,0.711,-0.560) | Pale stage backdrop with vertical fins and red seating divided by light radial aisles. L011 reports 21 rows, matching our existing count. | **A** Improve surface variation and aisle contrast on existing geometry. Keep row count and collisions. |
| [Red Amphitheatre P075](https://campus.dailydiff.workers.dev/#f,-243.2,-254.7,66.8,0.711,-0.560) | Separate compact arc of red steps around a square covered platform near Vyan. The closest game destination is Tejas Garden. | **B** Confirm that the circular feature is used as an amphitheatre before changing it. |
| [G Block Canteen P045](https://campus.dailydiff.workers.dev/#f,320.1,-176.7,26.1,-1.843,-0.560) | A stepped white dome surrounded by trees. The room list offers cafe, kitchen and store. | **B** Check the roof and canteen identity against a photo before changing Gourmet Affairs. |
| [Patiala Shahi Kathi Roll P048](https://campus.dailydiff.workers.dev/#f,264.9,-177.1,27.1,0.711,-0.560) | Marker by G courtyard range, around 38 m from the canteen marker. A low row, blue canopy and café tables are visible. The marker alone cannot identify a particular shopfront. | **B** Confirm stall and canopy location. Do not infer a separate building from marker bounds. |
| [Jaggi and Nescafe P047](https://campus.dailydiff.workers.dev/#f,403.3,-218.9,16.1,-1.289,-0.560) | Menu lists a Nescafe counter, two shops and an office. Counter view rendered dark. The combined pin sits near our Shop, about 98 m from the G Block canteen and 93 m from the separate Jaggi label L093. | **Hold** Keep the G Block Nescafé removed. This does not resolve the location left of the G entrance opposite B. |
| [PG west P015](https://campus.dailydiff.workers.dev/#f,-53.5,-398.7,75.3,0.340,-0.560) and [PG east P016](https://campus.dailydiff.workers.dev/#f,28.9,-383.5,75.3,0.346,-0.560) | Both show dark vertical bays, colored balcony panels, rooftop tanks and solar panels. Both use the same room totals. East floor 4 shows a corridor around an open court, 39 student rooms and 21 bathrooms. | **Hold** Keep Pavani west and Dhriti east. Preserve the paired washroom doors and existing lift locations. |

## Further checks

- **B** Check P072 Polytechnic Gate against our North Gate before adding an alias. Check P083 and P084 faculty housing H and I and P177 construction against current imagery.
- **B** Confirm the current shop names for L070 Ahaar, L096 Cafe Six and L082 Honey. Compare storefronts with existing shops before creating destinations.
- **Hold** Both PG entries offer ground through floor 8. Their student room counts are 23, 38, 38 and six floors of 39. Each totals 333 student rooms and 168 bathrooms, with two additional washrooms listed separately. Vahni shares this pattern. Our Dhriti tests cover 464 rooms and 232 shared baths. Repetition weakens the case for changing our layout. No verified lift positions emerged.
- **Hold** Check landscaping samples against roads, paths, structures and existing planting before placing anything. Keep off-campus trees separate. No wholesale replacement of campus roads, buildings or vegetation is proposed.

## What is in the snapshot

| Files | Coverage and limitations |
|---|---|
| [Places](places.csv) and [labels](labels.csv) | 189 directory records including 17 hostels and 16 food and shop records, plus 123 scene labels. Overlap is common. IDs refer to this snapshot. |
| [Buildings](buildings.csv), [entrances](entrances.csv), [floors](floors.csv) | 192 exterior bounds, 162 entrance records and 496 floor segments across 193 interior parts. Bounds can span courtyards. The last two raw entrance parameters remain uninterpreted. |
| [Rooms](rooms.csv) and [categories](room-types.csv) | 3,138 groups with counts totaling 16,221 across 71 types including corridors. Sample viewpoints do not provide individual room walls, doors or plans. |
| [Landscape](landscape.csv) | 19,593 instances including 7,125 trees, 9,206 outside trees, 38 palms, 1,098 stones, 872 plants, 1,173 shrubs, 65 lamps, nine benches and seven ducks. |
| [Views](views.csv), [object types](object-types.csv), [summary](summary.json) | 89 camera records, 401 object types and an inventory including 606 material names. No game meshes or player records included. |

## Alignment and confidence

The review projects source horizontal coordinates (u, v) into game metres using the existing campus transform from public/campus.json.

    X = 0.9910795192 u + 0.1332718520 v − 273.5829066
    Z = 0.1332718520 u − 0.9910795192 v + 57.4994538

The comparison uses 200 named game destinations. “Near existing point” means less than 20 m from a destination. “Check” flags selected conflicts for manual review. A destination may be an entrance, garden or camera stop some distance from the building centre. Use the overlay to investigate gaps. Never move a building solely to align two pins. Eight destinations were inspected in the live viewer. Remaining records come from the public data files.
