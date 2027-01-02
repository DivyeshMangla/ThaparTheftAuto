# Campus signage review

[Open the visual inventory](index.html) · [Shared renderer](../../src/campus.js#L81) · [Room labels](../../src/hostels.js#L86)

## Implemented update

[All 17 in-game stones](completed.jpg) · [Before and after](changes.jpg) · [Shared artwork](../../src/signage.js)

The campus owner's correction establishes Agira-style name stones across all 16 named residences, including both Vasudha wings. The historical observations below describe the earlier build. The owner’s update supersedes the older upright Vahni photo and previous PG placeholders. The [TIET directory](https://campusconnect.thapar.edu/hostels/hostel/directory) and [girls’ residences](https://www.thapar.edu/students/pages/girls-hostel) support the hall names. The directory does not establish exact placement, type, or inscriptions.

The comparison pairs show the earlier sign audit and the updated game framed to fit the new full pedestal. Viewing distances differ. The new stones use stepped bases, a textured face and a relief effect for lettering. The multilingual text is reconstructed. Unknown mottos are omitted, including the incompletely visible Vyom one. Centered Hindi with side rules fills that area when the motto is unknown. The existing positions are reused where practical. Ira and Vyan have new approach placements and Vasudha uses a marker at each wing instead of an extra generic duplicate.

Campus signs and hostel labels now fit the shaped text by scaling the font, without horizontal squeezing. Long headings at the gate, bank, workshop, department and food boards were rearranged. These changes do not verify every shop logo or sign location. Run checkSigns from tools/check-signs.mjs in the loaded game with window.__s to check marker coverage and collision.

## Original audit · what to preserve

[Agira](../../docs/references/agira/REPORT.md) has a strong visual hierarchy. Compare the [2025 photo](../../docs/references/agira/photos/loc8tiet_2025-07-29_front_south.jpg) with the [game](agira.jpg). The top script, English name, flame and two lower labels occupy distinct areas. The stepped stone base and shrubs anchor the sign. The reference also shows looser planting than the game's stacked spheres. Keep the composition. Use the physical construction and attention to typography as the standard for other halls, with each location's own design.

## Evidence by location

| Location | Current finding and action |
|---|---|
| [Neeram](../../docs/references/neeram/REPORT.md) | The [2025 south view](../../docs/references/neeram/photos/loc8tiet_2025-07-29_front_south.jpg) supports the stone and motto. Restore the curved strokes in the English name. Keep the old red hostel lettering off the glass. |
| [Vyom and Vahni](../../docs/references/vyom-vahni/REPORT.md) | Vyom needs the symbol in the “o”, a second small plate, white stones and the correct flagpole relationship. Only the beginning of the right-hand wording is legible. Vahni has a distinct grey upright near the east tower. Keep that form. Check its plaque edge, typography and mounting. |
| [Dhriti and Pavani](../../docs/references/dhriti-pavani/REPORT.md) | The same 0.95 × 0.42 m graphic is used on both dark slabs and Vahni's lighter slab. Neither PG marker is confirmed by the available exterior photos. The old PG image is of another structure. Treat the current markers as provisional until a front and oblique view establish placement and copy. |
| [Amritam](../../docs/references/amritam/REPORT.md) and [Prithvi](../../docs/references/prithvi/REPORT.md) | Compare [Amritam](../../docs/references/amritam/photos/loc8tiet_2025-07-29_south_front.jpg) and [Prithvi](../../docs/references/prithvi/photos/loc8tiet_2025_prithvi_hall.jpg). Check the cut in Amritam's A, brown tabs, ivy and pale edging. Keep the different proportions of Prithvi's tall base. |
| [Vasudha, Ira and Ananta](../../docs/references/vasudha-ananta-ira/REPORT.md) | Vasudha has evidence for “The Sacred Earth”. Verify actual wing suffixes before engraving any. Audit Ira's entrance marker separately. Ananta has a freestanding English board and an additional canopy label. Confirm both from a current approach photograph. |
| [Anantam](../../docs/references/anantam-hall/REPORT.md) | Inspect frames 001–008 and 188 from the 2025 tour for the arrival sequence, then 011 and 128–132 for Block A. The complex name is established. The evidence is weaker for the complete layout of the monument. |
| [Tejas and Vyan](../../docs/references/tejas-vyan/REPORT.md) · [Ambaram and Viyat](../../docs/references/ambaram-viyat/REPORT.md) | Preserve Vyan’s older fascia where visible. Confirm Tejas copy before designing a plaque. Ambaram has evidence for a dark stone. Do not infer a matching Viyat board just because the code shares a template. |
| [Main gates](../../docs/references/gates/REPORT.md) · [workshop and ELC](../../docs/references/workshop-elc/REPORT.md) · [E/F](../../docs/references/e-f-blocks/REPORT.md) | Check reading distance first. Separate arrows from text, set each script independently and wrap department names. Keep the owner's gate design. Avoid invented copy on illegible notices. |
| [Kravings](../../docs/references/kravings/REPORT.md) · [COS](../../docs/references/cos-oat/REPORT.md) | Give photographed raised lettering a physical return and shadow. Preserve Kravings’ hat, pan and color sequence. Check current tenants. Repeated generic menu dots are placeholders. |
| [Bank and health centre](../../docs/references/health-bank/REPORT.md) · [G Block](../../docs/references/g-block/REPORT.md) · [TAN](../../docs/references/tan/REPORT.md) | Check line breaks and script order on the ATM sign. Compare the depth of the projecting TAN panel with the [front photo](../../docs/references/tan/photos/loc8tiet_2025-07-29_front.jpg). Check fascia and canopy placement from the pedestrian route. |

Additional reference collections include the [TIET boys’ residences](https://www.thapar.edu/students/pages/boys-hostel), [TIET girls’ residences](https://www.thapar.edu/students/pages/girls-hostel) and [AGT project gallery](https://www.agtinfra.com/project). A hall name or distant view alone cannot establish the typeface or exact wording.

## What the measurements mean

The gallery captured 264 calls to the shared sign function during a full campus load, including 63 custom artwork calls and 46 with emission. These categories overlap. A multilingual stone can use several layers. The count excludes separate hostel label atlases, signs baked into other artwork, blank physical boards and any missing signs. Only the nine featured views were framed individually in 3D. The other previews are isolated sign textures.

The renderer sets most copy in the same system font stack and calls canvas fillText with a maximum width of 92% of the canvas. The audit compares that limit with measureText at the requested font size. The smallest ratio across nonempty lines is reported per layer. The browser may condense or resize lettering. The ratio measures layout pressure, not the exact shape of rendered glyphs. Values depend on available fonts.

42 layers exceed their line budget, including 22 below 80%. Notice headings reach 32%, a Kravings offer 38%, gate ID text 47%, SBI ATM 49%, an electrical department line 53%, workshop directions 64%, Pavani 67% and Dhriti and Vahni 73%. The 38 tests reduce font size proportionally on affected lines. Four compressed layers include custom drawings and need manual layout. These previews do not change gameplay.

## Order of work

1. Fix the severe typography cases first. Measure each script separately, preserve glyph shapes and use deliberate line breaks. Set a minimum readable height at the intended approach distance. Widen the panel only with photo support.
2. Build one verified example per construction type. Start with Neeram's monument, Vahni's plaque, the workshop direction board and Kravings’ shopfront. Model the slab, bevels, stepped base and physical panel return. Use relief only where supported by a close view. Keep printed faces flat. Add brackets, fasteners and plants where visible.
3. Match illumination. Test direct sun, shade and side views. Separate lettering from the support without coincident faces. Emission belongs on confirmed lit elements. Use mipmapped artwork at distance and reserve raised letter meshes for close views.
4. Check at 2, 8 and 20 metres with a moving camera at 1440p. Reject flickering, floating labels, clipped combining marks, stretched logos and silhouettes that disappear from the side. Check the room atlas independently before changing it. Compare frame times and texture allocations before extending the changes across campus.
