# Thapar campus rendering study

[Compare the four locations](index.html) · [Capture tool](../../tools/capture-render-study.cjs) · [Material code](../../src/renderStudy.js)

## Decision

Aim for a convincing eye-level walk in Patiala daylight. Use 2560 × 1440 as the 16:9 rendering target. The 2K preset is now the default. The adaptive renderer remains available for lower-power GPUs. The best first investment is the ground, followed by entrances and shaded recesses. Another pass on saturation alone will have diminishing returns.

The captures below predate the [residence signage update](../signs/completed.jpg).

## How to inspect the evidence

Run `npm run dev` and use the server URL with `?quality=2k` for the study, `?quality=control` for original shading at the same locked resolution, or `?quality=adaptive` to allow resolution changes. With no query parameters the game uses the 2K preset. An explicit `dpr` parameter alone still selects adaptive for older diagnostics. Use M to choose a location. On a smaller display the browser downsamples the larger buffer. On ultrawide screens the image fits inside 2560 × 1440 without stretching. The 4096² sun shadow texture is independent of the output size.

All 12 images are game captures from the same four saved camera positions, with the same sky, sun direction, geometry, viewport and JPEG quality. Captures wait for the staged asset upgrade. Foliage animation and GPU timing can vary. No offline color grading. In the viewer, switch the left side to locked 1440p and use Native crop to isolate material and light changes. The original adaptive JPEG has 2560 × 1440 display pixels but its 3D buffer measured 2048 × 1152 on this run. Automatic scaling varies across hardware.

| View | Adaptive | 1440p control | 1440p study | What to judge |
|---|---|---|---|---|
| Cycle avenue | [Before](street-before.jpg) | [Control](street-control.jpg) | [After](street-after.jpg) | The largest change. The red track is more matte, with subdued pigment variation. The distant tree line separates better. Sparse shrubs and identical trunks remain conspicuous. |
| Kravings terrace | [Before](cafe-before.jpg) | [Control](cafe-control.jpg) | [After](cafe-after.jpg) | Compare paving in direct sun and beneath benches. The table still reads as a perfectly uniform disc. It needs joinery, a rim and directional grain. |
| Ananta Hall | [Before](hall-before.jpg) | [Control](hall-control.jpg) | [After](hall-after.jpg) | Check the entrance shadow and screen edges. Small apertures still risk moiré in motion. The lobby lacks reflected color and convincing depth. |
| Dhriti exterior | [Before](west-before.jpg) | [Control](west-control.jpg) | [After](west-after.jpg) | Look at the entrance portal and flanking walls. The gain is subtle. The blank side wall, uniform glass and repeated bays dominate this view. |

### Measurements and limits

- 2,359,296 versus 3,686,400 rendered pixels, a 56.25% increase. The pixel cost of full-screen effects rises with area. This does not establish a corresponding FPS change. The [Three.js sizing guide](https://threejs.org/manual/pages/responsive.html) distinguishes CSS size from drawing-buffer resolution.
- The renderer and composer input both measured 2560 × 1440 from a 1920 × 1080 viewport before and after walking roughly 1.35 m. Resizing to 1366 × 768, 3440 × 1440 and 2560 × 1440 gave matching buffers of 2560 × 1439, 2560 × 1071 and 2560 × 1440. WebGL error samples returned zero. This short test cannot establish temporal stability across campus.
- In the avenue JPEG the mean difference between the largest and smallest RGB channel per pixel falls from 32.38 to 26.78 on a 0–255 scale at equal resolution. The share of pixels below 6 in weighted display brightness falls from 1.49% to 0.21% using weights 0.2126, 0.7152 and 0.0722. This documents less color separation and fewer crushed darks. Neither is a realism score. The study loses some foreground contrast, especially on white walls.
- Chrome reported a gradient-in-loop warning in both runs. There was also a 404 console line with no resource name in the capture log. No shader compile failure was observed. Investigate those before release. Headless captures are unsuitable for predicting the user's GPU frame rate.
- To reproduce, provide Playwright and Chrome, then run `node tools/capture-render-study.cjs`. The optional argument is before, control or after. PLAYWRIGHT_PATH can name a local Playwright installation. Check the measured dimensions in the console before reusing the adaptive label.

## Why the campus looks miniature

The existing [renderer](../../src/main.js) already has an HDR sky, filtered environmental lighting, a directional sun, local and campus shadows, screen-space occlusion, half-float postprocessing, AgX and SMAA. The issue is consistency between those systems and assets.

1. **Detail moves in and out of focus.** The old adaptive path can step down to a pixel ratio of 0.8, even at a large viewport. Separately, the texture loader starts small and later upgrades five sets of diffuse and normal maps to 2048px. A fixed quality mode removes one variable. It cannot restore missing geometry or prevent fine screens aliasing.
2. **Color carries too much of the material.** The shared box shaders often multiply a tint by concrete brightness. Plaster and paint receive similar highlights. Road roughness was inferred partly from unrelated ground noise. The original red path had painted marks without matching surface normals. A normal changes how light meets the surface and roughness changes the spread of the reflection. [Three.js physical material inputs](https://threejs.org/docs/pages/MeshStandardMaterial.html) and [color management](https://threejs.org/manual/pages/color-management.html) explain why color is decoded from sRGB while normals and roughness stay numeric.
3. **Repeated silhouettes remain visible.** A white block with a dark rectangle cannot show a real window reveal from an oblique angle. Likewise, a normal map cannot produce gaps under a bench, change a railing outline or cast a shadow from a projecting sill.
4. **Scale cues are inconsistent.** Trees, curbs, signs, chairs and stairs provide familiar sizes. Identical foliage, pristine edges, long uninterrupted walls and overly regular spacing make the campus read as a model. Use a person-height camera and align fixed references before judging color.

## What the study actually changes

| Component | Original | Study |
|---|---|---|
| Resolution | Adaptive, upper DPR normally 1.25 | Fixed aspect-preserving 1440p envelope |
| Plaster and painted campus pieces | Color modulation, some procedural edge wear | Surface normals and measured texture roughness from the concrete set, different strengths, restrained base staining |
| Road and path | Ground normals with estimated roughness, cycle paint mostly color | Asphalt and paver roughness, UV-aligned path normals, worn cycle pigment with markings protected |
| Sun / sky intensity | 17 / 2.6 | 15.5 / 1.93 |
| Haze density | 0.00060 | 0.00112 with existing height falloff |
| N8AO | Medium, radius 1.6, falloff 1, intensity 2.2 | High, radius 1.05, falloff 0.72, intensity 2.55, still half resolution |
| Exposure / bloom | 0.30 / 0.35 | 0.345 / 0.12 |
| Saturation / contrast / brightness adjustments | 0.10 / 0.15 / 0.025 | 0.018 / 0.105 / 0.005 |

The installed N8AO presets move from 16 to 64 occlusion samples. Together with the extra pixels this can mean about 6.25 times as many AO sample requests as the adaptive capture, before denoising. Test Medium first on constrained GPUs. This is a sample-count estimate, not a measured slowdown.

The shader constructs a tangent frame from neighboring pixel derivatives, including rotated surfaces. Relief fades from 16 to 78 m to reduce distant shimmer. The new path affects shared materials. Dedicated library, hostel interior, vegetation and some landmark shaders still need separate treatment. Concrete is a temporary proxy for painted surfaces. The three extra 2048² roughness images could use about 64 MiB total as expanded RGBA8 with full mip chains. This estimate excludes decode buffers. No new download service is required.

## Production sequence and acceptance tests

### 1 · Stabilize render size and motion

Record a repeatable 60-second route from the cycle lane past a hedge, a railing, an entrance and a shaded corridor. Capture one slow sideways pan, a sprint and a turn back after assets have streamed. Lock time and wind for comparisons. Collect median, 95th and 99th percentile frame times after warmup, plus shader compilation stalls. Track draw calls, triangles, texture count and per-pass GPU timings where available. Use [renderer statistics](https://threejs.org/docs/pages/WebGLRenderer) and [GPU timer queries](https://developer.mozilla.org/en-US/docs/Web/API/EXT_disjoint_timer_query) with disjoint results discarded.

Proposed desktop target is 60 fps with 95th percentile at or below 16.7 ms on the selected machine. Report a separate 33.3 ms tier if needed. Reduce distant foliage cost, AO samples and bloom before changing resolution. If an adaptive mode remains, add a cooldown and display its internal resolution. Avoid silently lowering the fixed preset.

### 2 · Build a material reference scene

Photograph or collect verified daylight references for red cycle coating, asphalt, pavers, painted plaster, exposed concrete, brick, glass, powder-coated metal and wood. Use the same wall under direct sun and open shade. Record real tile spacing, mortar width and repeat size, then build a small test scene with a corner, a recess, a step and one window. Compare at 1, 5, 20 and 60 m.

Use base color without baked directional shadows, matched normal and roughness, correct map orientation and scale in metres. Keep painted metal dielectric at the coating, reserving metallic response for exposed metal. Use broad dampness or fading at drains and footings, medium joints and fine grain. Rotate independent patches only on directionless surfaces. Keep paving lines and brick bonds aligned across modules. Make roof runoff follow the actual slope. Reject obvious tiling, swimming textures and universal dirt overlays.

Pack compatible channels, stage high-resolution maps by distance, and test [KTX2 compression](https://threejs.org/docs/pages/KTX2Loader.html) on mobile and desktop. Check normal seams and block artifacts. Keep lettering sharp and avoid allocating 2K maps to tiny props.

### 3 · Make contact and light believable

Calibrate exposure against neutral sunlit plaster, then adjust sky fill using a shaded recess. Keep sun direction aligned with the HDR sky. Tune contact shadows at chair feet, tree roots and parapets. [N8AO's guidance](https://github.com/N8python/n8ao) makes radius, sampling and half-resolution a quality/performance tradeoff. Compare AO off, half and full at identical exposure. Reject dark outlines around foliage, grey halos at depth edges and black corners.

The existing 190 m near-shadow span over 4096 texels gives roughly 4.6 cm per texel. Test a camera-following finer near band with a blended transition to the existing far map. Snap the projected center to shadow texels. Keep thin rails and leaves in a separate bias test. Check the current shadow anchor changes and door updates before increasing map size. Bake low-frequency skylight occlusion into static entrance recesses and under overhangs. Exclude moving doors. Avoid multiplying the same darkness into textures, baked light and screen-space AO.

### 4 · Remove visible glitches by cause

| Symptom | Isolation test | First fix |
|---|---|---|
| Pavement flashes or facade stripes | Toggle one overlapping mesh and inspect depth | Remove duplicate faces and cut openings. Keep deliberate decals on one controlled offset. Check the 0.15–4200 camera range before trying logarithmic depth. Retest AO and depth reconstruction after any change. See [Three.js cameras](https://threejs.org/manual/pages/cameras.html). |
| Screens sparkle while walking | Pan past Ananta with static wind and AO off | Filter subpixel patterns using derivatives and a coverage-preserving distant texture. Compare SMAA to a temporal prototype with motion vectors and disocclusion rejection only if shimmer remains. |
| Shadows slide or jump | Move slowly across the shadow update boundary | Stabilize the projection and align transition coverage. Check contact at both noon and low sun. |
| Trees or details pop | Walk forward and reverse across each distance threshold | Use hysteresis and short complementary fades. Align canopy shape and brightness between mesh and billboard. |
| Glass sorts incorrectly | Move past overlapping panes from both directions | Separate opaque frames, simplify overlapping transparent layers and use local reflection probes. Add recessed interior planes behind opaque distant glass. |
| Brief hitch on approach | Correlate frame spikes with texture swap, compile and buffer creation | Prewarm nearby variants, upload in a measured time budget and dispose unloaded resources. Trace the existing gradient warning to its material before changing shader loops. |

### 5 · Spend geometry where the eye notices it

Start with the avenue curb and Kravings terrace. Replace perfect table discs with rim profiles, grain, fixings and a base that meets the paving. Add curb joints, subtle drainage and root transitions supported by photos. At Ananta, give the perforated screen a close-range thickness model and a filtered distant representation. At Dhriti, model the glazing setback and reveals, then vary curtains and shaded room depth from actual reference. Keep interiors paused. Use small bevels on visible silhouettes, instance repeated parts and simplify distant geometry. Check player collision and doorway clearance after each physical change.

Then apply the approved families to the remaining hostels, COS, OAT, grounds and TAN. Audit each custom shader and unique building separately. Keep a fixed camera, close crop, moving route and GPU report per family. Promote a change only when it holds up under both direct sunlight and shade without introducing flicker, loading spikes or route regressions.
