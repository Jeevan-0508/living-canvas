# Visual refinement log

## Pass 1 — gallery composition

Added a full-screen museum composition with a restrained editorial masthead, artwork rail, left-hand curatorial text and an artwork-dominant stage. The first render was intentionally reviewed as a composition, not as a code preview.

## Pass 2 — KOI anatomy

Replaced fixed text fish with procedurally drawn bodies driven by 28 spine samples. Added tapered body volume, head/eye/mouth/barbels, dorsal and paired fins, translucent forked tail, pigment patterns and scale highlights. Fish are drawn from a depth-sorted simulation snapshot.

## Pass 3 — water and environment

Added a WebGL2 water pass with multi-octave noise, moving caustics and ripple impulses. The 2D scene adds irregular stones, lily pads, lotus, grasses, food and rain/snow. Fish are rendered before floating vegetation so pads and flowers occlude them.

## Pass 4 — character conversion

Added offscreen compositing and adaptive ASCII sampling. Cinematic mode preserves colour; Pure ASCII uses a strict monochrome ramp; Reference mode exposes the procedural scene. Edge voting is limited to high-confidence gradients to reduce glyph noise.

## Pass 5 — interaction and evidence

Verified the live browser at 60 FPS on the connected browser surface. Verified feed, weather, artwork navigation, render-mode switching, screenshot export and deterministic simulation tests. Captured KOI cinematic, fed, rain, pure, reference and eight collection screenshots plus a 20-second WebM recording.

## Pass 6 — collection wall redesign

Rebuilt the first viewport as a responsive four-column desktop / two-column mobile collection wall. Added eight original generated poster artworks, image-led cards, visible titles, focus states, an `OPEN ARTWORK` affordance and a separate KOI detail view with a clear return path. Added cache-busted module references and guarded the detail renderer against zero-size canvas races.

## Pass 7 — KOI detail correction

The first detail-view default was rejected because cinematic ASCII overwhelmed the fish and water into unreadable glyph noise. The detail view now opens on the curated generated artwork poster. Reference, Cinematic ASCII and Pure ASCII remain explicit exploratory modes, with the mode label and interaction hint changing to match the selected presentation.

## Known limitations

- Headless browser capture reports lower FPS because software rendering and offscreen text rasterisation are slower than the connected GPU-backed browser; the live browser reports 60 FPS.
- The seven non-KOI works currently have distinct procedural previews, not their final bespoke engines. KOI is the active flagship work and should be refined before the remaining works become full exhibitions.
- The eight collection posters are generated presentation assets; they are not the live simulation output.
- Canvas fallback is still not implemented when WebGL2 is unavailable.
- Video is WebM; MP4 transcoding is unavailable on this host.
