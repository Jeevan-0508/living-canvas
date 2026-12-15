# Artwork-first review — version 9

## Scope
This revision replaces the KOI visual renderer and replaces the generic water-backed previews for the other seven gallery entries with individually animated artwork studies. The underlying curated illustrations remain the original project assets. Non-KOI works are not represented as full physical simulations; GENESIS uses independently moving agent visualization, not a validated evolutionary biology simulator.

## Art direction benchmark
- Cohesive palette, foreground/background separation and deliberate negative space.
- Recognizable rounded koi, stable irregular pigments, pearl-like scale highlights and translucent fin rays.
- Soft emerald depth, organic caustics, purple lotuses, winding vegetation and understated surface movement.
- One visual language across the museum, distinct subject-specific movement per scene.
- No default static poster masquerading as live artwork; no water shader behind unrelated worlds.
- Cinematic Pixel uses actual nearest-neighbor cells; Pure ASCII remains available.
- Responsive aspect ratios, bounded swimming and individual direct-click startle response.

## Verification evidence
The exact new renderer modules were exercised in a local Chromium harness at 1280×720. The koi preview rendered 119 animation frames in a two-second sample (approximately 59.5 FPS). No JavaScript page errors were detected. All seven other world renderers were exercised with their procedural fallback because the repository's original raster posters were not available in the local browser harness. This does not certify performance on other hardware or visually verify the deployed gallery with actual posters. The isolated renderer preview used representative fixture positions and phases; numerical swimming tests exercise the production simulation separately. Do not equate these checks with museum-quality artistic certification.

## Art studies
KOI: procedural textured fish, planted margins, layered emerald water, purple flowers and small creatures.
MEDIEVAL: original illustration plus moving birds, mist and floating autumn dust.
GENESIS: individual organism agents, luminous cell structures and drifting particles.
COSMOS: twinkling stars and animated orbital lights.
EDO: drifting sakura petals, warm light and haze.
ABYSS: translucent pulsing jellyfish, light shafts and suspended particles.
INFERNO: rising embers, warm glow and moving ash haze.
SOLITUDE: drifting snow and cold mountain mist.

## Remaining limits
The art is a stylized procedural illustration, not photorealistic. The non-KOI studies use layered motion over their original illustrations, not complete 3D worlds. No visual review of full live GitHub Pages deployment has yet been performed. Real-device frame-time profiling, long-duration browser interaction testing and further art-direction review remain required before any final quality claim.

## Regression gates
Run `node --test test/artwork-v9.test.mjs` for the four automated scenarios. The scenario bodies were executed against the actual source before publication and passed. The full existing npm suite was not executed in this session.

## Manual visual review gates (not yet passed on deployed site)
For every artwork, compare actual 1280×720 and mobile captures of the full composition, both Living Painting and Cinematic Pixel. Watch a continuous 30-second clip: no abrupt jumps, disappearing actors or synchronized motion. Verify artwork-specific effects do not obscure the focal subject. KOI: click each animal, observe escape and calm recovery; feed near corners; confirm fin and tail attachment and silhouette visibility. Measure FPS on the target device rather than relying on the isolated preview. Reject any artwork that merely resembles a generic dashboard or particle effect. Record a screenshot and a concrete visual critique before further refinements. Artistic quality is subjective and is not certified by the numerical tests.
