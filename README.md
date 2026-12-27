# LIVING//CANVAS

LIVING//CANVAS is a local-first digital museum for procedural worlds, artificial life and cinematic ASCII rendering.

The landing view is a compact 2×4 collection wall with eight original artwork posters. Select any tile to enter its detail view; KOI opens the interactive flagship engine.

The first flagship work is **KOI / The Living Pond**. It is an original implementation: a fixed-timestep koi simulation feeds a procedural scene compositor, a WebGL2 caustic-water pass and a character-sampling renderer. The reference mode exposes the underlying scene while Cinematic ASCII and Pure ASCII are the intended gallery presentation modes.

## Run locally

```text
npm test
python -m http.server 4173
```

Open `http://127.0.0.1:4173/`.

## Current capabilities

- 28-sample articulated fish spines with travelling body waves.
- Eleven procedural Nishikigoi palettes, including Kohaku, Sanke, Showa, Tancho, Asagi, Shusui, Ogon, Utsuri, Benigoi and Butterfly.
- Procedural head, eyes, mouth, barbels, dorsal/paired fins, forked tail and scale highlights.
- Fixed-timestep movement with acceleration, deceleration, steering, separation, depth drift, feeding and disturbance response.
- WebGL2 water shader with multi-octave noise, moving caustic highlights and ripple impulses.
- Offscreen compositing into a 100–220 column adaptive ASCII grid with luminance, edge and colour-aware glyph selection.
- Curated Artwork, Cinematic ASCII, Pure ASCII and Reference modes; the curated poster is the safe visual default.
- Rain and snow disturbances, lily pads, lotus, grasses, stones and drifting food.
- Deterministic seeds, screenshot export, pause, fullscreen and speed control.
- Eight collection descriptors with generated gallery artwork and distinct procedural detail previews; KOI remains the first interactive work.

## Attribution and scope

The implementation is original and does not copy source code or assets from the named references. Gallery posters are original generated images created for this project and stored under `public/assets/gallery/`. Research notes and license review live in [`docs/reference-assessment.md`](docs/reference-assessment.md). HAKAI WORLD was inspected for architecture patterns only and remains unchanged.

The `evidence/` directory contains local visual captures from browser verification. The live animation is recorded as WebM because the host does not provide an FFmpeg encoder.

## Architecture

See [`docs/architecture.md`](docs/architecture.md), [`docs/acceptance.md`](docs/acceptance.md) and [`docs/visual-refinement-log.md`](docs/visual-refinement-log.md).

## Living Painting renderer

KOI defaults to the interactive Canvas2D Living Painting mode. It uses a cached procedural pond bed, layered caustic ribbons, 42-sample deformable fish geometry, stable body pigments, translucent paired fins, scales, lily pads, flowers, surface glints and interactive ripples. Cinematic ASCII is now a hybrid overlay that retains underlying color and geometry; Pure ASCII remains character-only. The static Artwork mode is explicitly separate. Other gallery works retain their previous implementation. This renderer is a procedural illustration, not photorealistic fluid simulation. Browser visual quality and frame rate require further verification.

### Cinematic Pixel (v8)
Cinematic mode now samples the finished animated painting into a real square-pixel grid, upscales with nearest-neighbor sampling and draws a fine cached grid. It updates every display frame without a per-cell readback/text loop. Pure ASCII remains character-only. Fish use independent waypoints, damped steering and predictive edge/neighbor avoidance, with direct-click startle and smooth recovery. Water lights, plants and lily pads are cached. These are stylized procedural illustrations, not photorealistic ecological models.

## Living Art Collection (v9)
The KOI renderer now uses a textured, layered painting with procedurally generated depth, refraction-like caustics, detailed koi sprites, purple lotuses, vines and small pond creatures. Other works open as distinct animated studies over their original gallery illustrations instead of generic water previews. Cinematic Pixel is the default, with Living Painting, Pure ASCII and static Artwork available. See [the v9 artwork audit](docs/artwork-audit-v9.md) for exact evidence and limitations.

## Full-composition cinematic refinement (v10)
All eight source posters are square (1254×1254). Illustrated studies now use their native square presentation with centered contain fitting, no camera crop or pan. The animated koi painting retains its wide presentation. The cinematic pipeline adds bounded, subtle luminance edge enhancement at the pixel-grid resolution, a finer pixel grid and scene-specific contrast. ABYSS jellyfish follow continuous bounded paths. See [v10 visual audit](docs/artwork-audit-v10.md).

## AETHER Studio

The creative workspace in [studio/](studio/) extends LIVING//CANVAS without replacing its gallery or simulation. Open **AETHER Studio** in the gallery, or choose **Edit poster in Studio** on an artwork. The editor uses the source poster, not the underlying live simulation.

- Three additional original AETHER landscapes, plus all eight original LIVING//CANVAS posters.
- Import local images; adjust atmosphere, color, camera, framing and loop timing.
- Save and reopen browser-local editable projects; import/export portable .aether files.
- Export PNG/JPG, browser-supported MP4/WebM video, or self-contained animated HTML.
- Install as a browser app where supported. Animated desktop playback requires a compatible wallpaper manager.

Run `npm run serve` and open `http://localhost:4173/studio/?gallery=1`. See [studio documentation](docs/aether-studio.md).
