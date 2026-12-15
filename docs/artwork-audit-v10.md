# Gallery-wide framing and cinematic audit — v10

## Root cause and changes
All eight PNG headers were inspected directly at the previous revision; each is 1254×1254. The v9 renderer used max-scale cover plus 2.5% extra zoom and camera drift. The CSS static artwork and gallery thumbnails also used cover. This cropped square originals inside wide viewports. V10 uses exact centered contain fitting in the animated renderer and static artwork, native square framing in illustrated modes, and uncropped square gallery tiles. KOI remains widescreen when procedural, square in static Artwork.

## Scene tuning
- KOI: slightly finer pixel sampling and restrained luminance sharpening; existing painting and fish motion retained.
- MEDIEVAL: full square composition, reduced fog, continuous bounded birds.
- GENESIS: full composition, bounded cell cores and appendages, lower ambient glow.
- COSMOS: no crop, fewer decorative stars, mild edge grading to avoid halos.
- EDO: full composition, reduced haze and petal density.
- ABYSS: full orange jellyfish illustration visible without viewport cropping, four smaller animated jellyfish with bounded bell/tentacle paths, reduced light-shaft opacity. Existing source art cannot be uncropped if the original image itself intentionally truncates a subject.
- INFERNO: full composition, reduced ash/ember overlays, restrained contrast.
- SOLITUDE: full composition, lighter mist and fewer snow particles.

## Tests executed before publishing
- 64 framing calculations (eight works, eight viewport shapes).
- 38400 animated jellyfish position/extent samples over 10 simulated minutes in four viewport shapes.
- 8 edge and flat-pixel tests, one per art profile.
- 105 render function calls with a simulated Canvas context and square poster metadata.
- All eight cinematic grading paths and one Pure ASCII path exercised with simulated Canvas.
- Updated JavaScript syntax checked.
- The corresponding numerical regression tests are included in test/artwork-v10.test.mjs.

## Limitations
These are source-level and simulated-canvas tests, not browser screenshots. The actual live Pages URL was not accessible from the review environment, so visual comparison, pixel sharpness on a real display, measured FPS, and full-gallery browser acceptance are not certified. Sharpening introduces one bounded low-resolution pixel readback per cinematic frame (approximately 150k cells maximum); device-specific performance must be measured. Seven works remain animated illustration studies, not fully modeled physical worlds. The source posters were not regenerated or edited. 
