# KOI reference assessment

Assessment date: 2026-12-15

## Scope and evidence boundary

This assessment covers the KOI/Living Canvas constraints in docs/architecture.md and docs/acceptance.md, the local HAKAI WORLD checkout at C:\Users\HP\Jeevan Projects\hakai_world, and the two external koi references resolved from the task context:

- souranyp-stack/koi-pond-garden
- AndyLeAI/Andy_KOI_Pool

The Living Canvas repository contains no committed product source or external-reference register. The two koi repositories above are therefore the auditable reference set for this pass; any other user-intended URL remains missing evidence.

This is an implementation and provenance assessment, not legal advice. “Reusable” below means an idea can be reimplemented independently. It does not mean upstream code, art, text, shaders, audio, names, or branding may be copied.

## Executive decision

Use the references as design and architecture inputs only. Implement KOI from original source under the existing no-build, native-ES-module boundary. Do not copy upstream code or assets.

The strongest reusable pattern is the separation already proposed for Living Canvas: deterministic simulation, an offscreen render source, presentation passes, and a descriptor registry. HAKAI WORLD demonstrates this boundary particularly well, but its code is not licensed for reuse and its visual assets/name/lore are explicitly attributed to a separate all-rights-reserved project. The koi references are useful for interaction and atmosphere, but their single-file architectures do not fit KOI’s eight-artwork gallery contract without substantial redesign.

## Comparative matrix

| Reference | What is demonstrably useful | Fit with Living Canvas | License / provenance finding | Decision for KOI |
| --- | --- | --- | --- | --- |
| [Koi Pond Garden](https://github.com/souranyp-stack/koi-pond-garden) | Procedural geometry, fish patterns and textures, water/ripple/reflection/refraction treatment, camera modes, weather/season changes, synthesized ambience, and a static no-build delivery model. Its README says the scene is generated at runtime and uses Three.js plus dat.gui from CDNs. | High for the proposed “living canvas” feel and water research; medium for architecture because everything is intentionally concentrated in one HTML file. Its external dat.gui and CDN assumptions conflict with KOI’s dependency-minimization stance. | Repository LICENSE is MIT, copyright 2026 Sourany Phomhome. MIT permits reuse with the copyright and permission notices, but this task explicitly forbids copying upstream code. The repository’s preview media and any third-party dependency/resource terms still require separate review. | Reimplement the experience ideas and control semantics from scratch. Do not port the HTML, shaders, constants, geometry recipes, text, or visual identity. |
| [Andy_KOI_Pool](https://github.com/AndyLeAI/Andy_KOI_Pool) | Scene presets for weather/seasons, responsive pointer/touch interaction, feeding/startle reactions, camera orbit/zoom, per-scene audio, and a clear static-server deployment path. | Medium for KOI interaction and graceful audio fallback; low for the core gallery architecture because it is a single-page experience with CDN-loaded Three.js, Google Fonts, and optional music files. | Repository LICENSE is Apache-2.0. Its README states that the Apache grant applies to the project’s source code, while music, images, and third-party resources are not automatically Apache-licensed. Apache redistribution requires the license, copyright/attribution notices, modified-file notices, and any applicable NOTICE content. No upstream code is to be copied here. | Borrow the interaction checklist and resource-inventory discipline as concepts. Use original controls and generated/audio-safe content; do not reuse music, images, wording, or code. |
| [HAKAI WORLD](https://github.com/Jeevan-0508/hakai_world) | Explicit simulation/render separation; seeded RNG; finite-state creature behavior; worker snapshots; main-thread authority for camera input; dynamic population; instancing; LOD; capability fallbacks; headless simulation tests; and honest verification notes. | High for KOI’s proposed simulation contract, fixed-step thinking, lifecycle/disposal, capture metadata, and fallback policy. The HAKAI visual/game domain is not a suitable source of KOI artwork or brand treatment. | The local checkout at commit 1d988959ac04637de58c09d00c493fe619c3bd09 has no tracked LICENSE, COPYING, or NOTICE file. The public repository page also exposes no license label. Its README says the art, HAKAI name, and lore belong to hakai-protocol-v2. Public visibility is not a reuse grant. | Reimplement the architectural ideas against the Living Canvas contracts. Do not copy source, comments, assets, names, lore, palette, or UI language. Treat the repository as reference-only until its owner grants a license. |
| [HAKAI PROTOCOL v2 license](https://raw.githubusercontent.com/Jeevan-0508/hakai-protocol-v2/main/LICENSE) | Provenance check for the HAKAI WORLD assets and branding. | Not a KOI implementation reference. | The license text says “All rights reserved” and grants no permission to use, copy, modify, merge, publish, distribute, sublicense, or sell any part without explicit written permission. | Do not use HAKAI PNGs, banner art, HAKAI name/lore, or derived visual identity in KOI. Obtain written permission before any reuse. |

## Local HAKAI WORLD audit

### Reusable architecture ideas

The local repository is a useful pattern catalog for KOI, not a code source:

- src/sim/ has no Three.js or DOM dependency. world.js owns world state and ticking; renderer modules read state rather than mutating gameplay state.
- src/sim/rng.js makes seeded world generation reproducible. The same rule belongs in KOI’s artwork simulations, with named substreams so adding particles does not reorder fish behavior.
- src/sim/worker.js sends a plain-data snapshot from a 20 Hz simulation to the render loop. The useful idea is ownership and serialization, not the snapshot code itself. KOI should keep snapshots compact, stable, and renderer-neutral.
- src/render/creatureInstancing.js groups repeated visuals and updates transforms/colors in batches. For KOI, the equivalent is a bounded fish/ripple buffer or batched draw list; do not reproduce the module or its billboard implementation.
- src/main.js feature-detects WebGPU and falls back to WebGL. KOI’s architecture instead names WebGL2 as the primary target, so the directly reusable policy is capability probing plus recoverable fallback, not the Three.js integration.
- tests/run.js is a small, dependency-free simulation harness. KOI should begin with deterministic fixtures for seed replay, frame stepping, descriptor lifecycle, and unsupported-capability paths before adding tooling.

### Findings and risks

- node tests/run.js was run against the local checkout: **135 passed, 2 failed**.
- The two failures are the documented carcass tests. The global player-proximity transition can replace SCAVENGE (and likely GATHER) before the creature consumes the target. This confirms that emergent state priority needs explicit transition policy in any KOI simulation, even if KOI has no predators or carcasses.
- The repository README says phases 6–8 were not visually verified in a stable full-screen browser session. WebGPU and instancing should therefore be treated as patterns requiring fresh KOI visual verification, not as proven drop-in behavior.
- “Zero deps” is only true of package installation. index.html loads Three.js and the WebGPU build from jsDelivr, while style.css loads Google Fonts. That network surface conflicts with the current KOI architecture’s browser-only/no-runtime-package default unless a later ADR approves it.
- The HAKAI repo’s source assets are reused from hakai-protocol-v2, whose license is restrictive. The HAKAI WORLD README is an attribution/provenance statement, not a redistribution permission.

## License and attribution notes

1. **No upstream code copying.** KOI should contain independently written simulation, renderer, shader, control, and capture code. Similar behavior is acceptable; copying expression, source structure, comments, constants, shader text, or distinctive visual treatment is not.
2. **HAKAI is blocked for content reuse.** Do not include HAKAI assets, the HAKAI name, lore, banner, creature identifiers, or a close imitation of the dark-fantasy brand. The upstream license requires written permission.
3. **HAKAI WORLD is blocked for code reuse.** There is no repository license granting rights. A public GitHub repository, a README attribution, or a working live demo does not substitute for a license.
4. **MIT reference.** If a future review explicitly approves copying a portion of Koi Pond Garden, retain its MIT copyright and permission text in KOI’s third-party notices and identify the copied files. That is not authorization for this task; the current implementation plan is independent reimplementation.
5. **Apache reference.** If a future review explicitly approves copying a portion of Andy_KOI_Pool, include Apache-2.0, preserve copyright/attribution and any NOTICE, and mark modified files. Audit its music/, screenshots, fonts, and any other media separately.
6. **Runtime libraries.** If KOI later adopts Three.js, include the exact version’s MIT notice. Do not assume a reference repository’s license covers Three.js, dat.gui, Google Fonts, music, screenshots, or generated media.
7. **Attribution is not permission.** A credit line can satisfy a license condition when a valid license exists; it cannot cure an unlicensed HAKAI asset or code import.
8. **Record provenance at intake.** Before adding any external asset, record URL, commit/tag, file path, author, license, attribution text, and whether commercial redistribution is permitted. Reject entries with NOASSERTION, missing terms, or asset-specific ambiguity until reviewed.

## Concrete guidance for original KOI code

### 1. Preserve the Living Canvas boundary

Use the existing architecture as the source of truth:

- src/app/ owns gallery state, selection, timing, capability profile, and lifecycle.
- src/content/ owns eight descriptors and metadata only.
- src/simulation/ owns seeded state and fixed-step updates; it must not import DOM, WebGL, Three.js, or audio.
- src/render/ consumes a snapshot and owns GPU resources.
- src/capture/ observes the rendered frame and never advances simulation.

A descriptor should identify an artwork and its factories, but it should not hold mutable runtime state. Switching artworks must dispose the old simulation, renderer, listeners, targets, and audio handles before constructing the new instance.

### 2. Implement a first koi study as an original simulation

Start with one descriptor, not eight. Use a seeded school model with:

- fish position, heading, velocity, phase, scale, and palette role in typed arrays;
- bounded attraction, separation, alignment, boundary, and gentle current forces;
- a small event queue for original ripple impulses and feeding-like attention events;
- a fixed timestep and capped catch-up loop;
- deterministic substreams for fish placement, pattern parameters, ripple timing, and texture variation;
- a reusable snapshot containing only render-ready positions, orientations, scales, colors, and ripple instances.

Choose the equations, coefficients, palette, fish silhouette, pattern generator, and shader functions independently. Do not lift koi geometry, pattern names, noise functions, water equations, or constants from either koi reference.

### 3. Use the proposed presentation pipeline

Render the study into a bounded offscreen WebGL2 target, then apply the KOI presentation passes:

    seeded fish simulation
            -> offscreen scene
            -> original water/displacement composite
            -> optional ASCII sampler
            -> visible canvas and capture hook

Keep water as a presentation effect over the scene, not a second simulation. Use a small ripple impulse buffer and deterministic time inputs. The first version should avoid temporal feedback; it complicates reset/replay and makes capture behavior harder to explain.

If a raw WebGL2 renderer is used, keep shader/program/texture/framebuffer ownership in one renderer resource registry. If Three.js is later approved, record that decision and the exact MIT notice before adding it. Do not add dat.gui merely because a reference uses it; implement the KOI controls through the existing semantic command layer and accessible native controls.

### 4. Make controls accessible and dependency-light

Expose visible controls for play/pause, seed, reset, quality, water, ASCII, and capture. Pointer/touch gestures may add orbit, feed/ripple, or focus behavior, but they must not be the only path. Preserve keyboard operation, visible focus, accessible names, narrow/wide viewport usability, and clear disabled states as required by acceptance.md.

Treat audio as optional enhancement. Start with no external recordings. If synthesized audio is added, create a small owned audio adapter, gate it behind an explicit user gesture, and dispose its nodes on artwork switch. Do not import the koi references’ music or audio files.

### 5. Add evidence before expanding the gallery

Before adding the remaining seven descriptors, verify:

- same descriptor + seed + fixed steps gives the same logical snapshot;
- a different seed diverges without changing descriptor registration order;
- switching artworks disposes all resources and listeners;
- WebGL2 unavailable, context loss, capture unsupported, and audio blocked produce recoverable states;
- resizing changes presentation size without changing logical state;
- ASCII work stays within the configured cell budget;
- a screenshot records artwork id, seed, frame index, simulation time, dimensions, DPR, quality, and enabled effects;
- the first study passes keyboard/focus/name checks and the approved narrow/wide viewport checks.

Do not claim visual parity with a reference. Record KOI’s own acceptance evidence and any unverified browser/GPU paths.

## Source list

### Local sources

- C:\Users\HP\Documents\ChatGPT\Living Canvas\docs\architecture.md — proposed no-build gallery boundary, contracts, determinism model, WebGL2/offscreen/ASCII plan, and verification requirements.
- C:\Users\HP\Documents\ChatGPT\Living Canvas\docs\acceptance.md — KOI release gates and accessibility/reproducibility expectations.
- C:\Users\HP\Jeevan Projects\hakai_world\README.md at commit 1d988959ac04637de58c09d00c493fe619c3bd09 — feature inventory, architecture notes, provenance statement, and known verification gaps.
- C:\Users\HP\Jeevan Projects\hakai_world\src\sim\world.js, src\sim\rng.js, src\sim\worker.js, src\sim\creature.js, src\render\creatureInstancing.js, src\main.js, tests\run.js — local implementation evidence and test behavior.
- node C:\Users\HP\Jeevan Projects\hakai_world\tests\run.js — executed result: 135 passed, 2 failed.

### External primary sources

- [Koi Pond Garden repository and README](https://github.com/souranyp-stack/koi-pond-garden) — features, dependency claims, procedural-content description, and MIT repository label.
- [Koi Pond Garden MIT license](https://raw.githubusercontent.com/souranyp-stack/koi-pond-garden/main/LICENSE) — copyright and notice conditions.
- [Andy_KOI_Pool repository and README](https://github.com/AndyLeAI/Andy_KOI_Pool) — interaction, scene, dependency, and media-license caveats.
- [Andy_KOI_Pool Apache-2.0 license](https://raw.githubusercontent.com/AndyLeAI/Andy_KOI_Pool/main/LICENSE) — redistribution, attribution, modified-file, and NOTICE conditions.
- [HAKAI WORLD repository and README](https://github.com/Jeevan-0508/hakai_world) — public repository contents, no displayed license, and HAKAI asset/lore provenance statement.
- [HAKAI PROTOCOL v2 license](https://raw.githubusercontent.com/Jeevan-0508/hakai-protocol-v2/main/LICENSE) — all-rights-reserved restriction on the source art/name/lore project.
- [Three.js MIT license](https://raw.githubusercontent.com/mrdoob/three.js/r169/LICENSE) — notice requirement if Three.js is later approved as a KOI dependency.

