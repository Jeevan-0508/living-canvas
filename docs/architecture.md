# Living Canvas architecture

Status: proposed

This document defines the first implementation boundary for Living Canvas: a no-build browser gallery of deterministic generative artworks. It is intentionally a small runtime architecture. The repository currently contains no committed source, package manifest, or existing runtime conventions, so decisions marked **Assumption** are implementation defaults rather than compatibility claims.

## Assumptions

- **Repository baseline:** the repository is empty apart from Git metadata; this document is the first project artifact and no existing source conventions need to be preserved.
- **Runtime:** the gallery is loaded from a static HTTP server in a modern browser. Direct `file://` loading is not a supported deployment mode.
- **Rendering:** Canvas2D is available for fallback; WebGL2 is the preferred path for the full scene and water effect.
- **Content:** the eight artwork names below are initial working slots, not pre-existing product requirements or completed visual specifications.
- **Capture:** still-frame capture is required; live video capture is an optional adapter when the browser exposes `canvas.captureStream`.
- **State ownership:** one active artwork is rendered at a time, and gallery-level controls apply to that active instance.

## Architecture decision record

### ADR-001: Use a static ES-module application with explicit simulation and rendering boundaries

**Context**

Living Canvas needs several animated artworks, a shared control surface, WebGL2 water, an offscreen scene, ASCII sampling, deterministic seeds, and capture hooks. It must run as a gallery without a bundler or build step. The main maintainability risk is allowing artwork code, timing, WebGL resources, DOM controls, and capture behavior to become one frame-loop script.

**Decision**

Use a browser-native ES-module application served as static files. Keep the runtime split into:

1. **Application shell** — gallery selection, lifecycle, shared state, control wiring, and frame scheduling.
2. **Simulation** — deterministic state transitions and artwork-specific model updates; no DOM calls and no direct drawing calls.
3. **Rendering** — WebGL2/Canvas2D presentation of a supplied simulation snapshot; no mutation of simulation state.
4. **Capture** — a small adapter around render targets and browser media APIs; it observes the same rendered frame as the screen.
5. **Content registry** — eight data descriptors that select simulation and renderer factories without embedding gallery logic in artwork modules.

The browser is the runtime dependency. Use plain `.js` modules, CSS, and HTML; do not introduce TypeScript, JSX, a bundler, a package manager, a generated asset directory, or a runtime dependency unless a later decision records why the no-build constraint no longer holds.

**Why this shape**

- Native modules provide file-level boundaries while preserving direct browser execution.
- A simulation snapshot makes renderer changes and capture deterministic without coupling them to the update loop.
- A shared renderer contract lets artwork descriptors be added without editing the application shell.
- An offscreen scene gives water and ASCII sampling a stable input, independent of the visible canvas.
- A seeded random source makes gallery states reproducible and capture tests meaningful.

**Alternatives considered**

- **One canvas script:** lowest initial file count, but simulation, rendering, controls, and capture become inseparable. Rejected for maintainability.
- **Per-artwork self-contained pages:** simple isolation, but duplicates controls, timing, capture, and resource cleanup. Rejected for a gallery.
- **A framework or build pipeline:** improves type checking and packaging, but violates the no-build browser requirement and adds an operational dependency. Deferred.
- **WebGPU-first rendering:** attractive for future effects, but WebGL2 is the requested water target and has broader current browser availability. Rejected as the primary path.

**Consequences**

Positive:

- A reviewer can reason about simulation, presentation, and capture independently.
- An artwork can be tested with a fixed seed and synthetic time without a browser canvas.
- The visible canvas, water pass, ASCII pass, and capture path can share one frame identity.
- Adding an artwork is primarily a descriptor plus a simulation/render implementation.

Tradeoffs:

- The app must explicitly manage ownership and disposal of GPU resources.
- Data crosses a simulation/render boundary each frame; snapshots must stay compact and allocation-aware.
- Native ES modules require correct static-server MIME handling and do not support direct `file://` loading reliably.
- WebGL2 capability probing and fallback behavior are required.

### ADR-002: Render through an offscreen scene before applying water and ASCII views

Render the artwork into a scene target first. The visible output is then produced by one or more presentation passes:

```text
simulation state
      |
      v
offscreen scene (RGBA texture + framebuffer)
      |                    \
      v                     v
WebGL2 water composite       ASCII sampler -> text/overlay layer
      |
      v
visible canvas / capture source
```

The offscreen scene is the canonical visual source for effects. The water pass samples it with a deterministic displacement field driven by simulation time and seed. The ASCII sampler reads a downsampled representation of the same scene, converts luminance and optional color bands to glyphs, and exposes the result as a renderable overlay or DOM text layer according to the active descriptor.

This avoids rendering an artwork twice with subtly different state and permits a descriptor to opt out of water or ASCII without changing the app loop.

### ADR-003: Make time and randomness explicit inputs

Each artwork instance owns a normalized seed and a simulation clock. The frame loop passes a fixed-step update context and a render context; artwork code must not call `Math.random()` or read wall-clock time directly.

The default runtime may use real elapsed time for pacing, but simulation advances in bounded fixed steps. A capture or test can supply an exact frame index and fixed timestep. Randomness comes from a small deterministic PRNG that can derive named substreams, for example `artwork`, `particles`, and `texture`, so adding a new random call in one subsystem does not reorder every other subsystem.

## Implementation boundary

### In scope

- A single-page gallery shell with artwork selection, seed control, pause/resume, reset, quality, water, ASCII, and capture controls.
- Eight registered artwork descriptors.
- A fixed-step simulation loop separated from rendering.
- A WebGL2 renderer with an offscreen scene framebuffer and water composite pass.
- Capability detection and a Canvas2D fallback for artworks that can render without WebGL2.
- ASCII sampling from the offscreen scene at a bounded grid size.
- Deterministic seeds, reset/replay, and frame-addressable capture hooks.
- Explicit resize, visibility, context-loss, and disposal behavior.
- Lightweight diagnostics and no-build local development through any static HTTP server.

### Out of scope for the first implementation

- Server-side rendering, persistence, accounts, remote artwork loading, or a backend API.
- User-authored artwork scripting or arbitrary shader upload.
- Audio input, camera input, device sensors, multiplayer state, and cloud galleries.
- Video encoding implemented by the app. Capture hooks may expose frames or a `MediaStream`; encoding can remain a browser or external concern.
- A general ECS, plugin marketplace, shader graph, asset pipeline, or design system.
- Guaranteeing bit-identical pixels across different GPUs, browser versions, color-management settings, or shader precision levels. Determinism means repeatable logical state and stable output within a supported renderer/environment.

### Proposed module map

The names below are a boundary proposal, not existing files. They are intentionally conventional so the repository can grow without a directory taxonomy exercise.

```text
index.html
styles.css
src/
  main.js                         application entry point
  app/
    gallery.js                    artwork selection and active-instance lifecycle
    state.js                      serializable UI/runtime state
    loop.js                       fixed-step clock and frame orchestration
    capabilities.js               WebGL2, OffscreenCanvas, and media checks
  content/
    registry.js                   the eight descriptors and lookup by id
    descriptors.js                descriptor metadata only
  simulation/
    contract.js                   documented interfaces and snapshot shape
    rng.js                        seeded PRNG and named substreams
    clock.js                      fixed-step accumulator and replay clock
    artworks/
      ...                         artwork-specific model/update modules
  render/
    renderer.js                   renderer facade and target lifecycle
    webgl2/
      context.js                  context and resize handling
      offscreen-scene.js          scene framebuffer and texture
      water-pass.js               WebGL2 water shader and composite
      ascii-sampler.js            bounded scene readback/downsample
      resources.js                shader/program/buffer ownership
    canvas2d/
      fallback.js                 reduced renderer for supported descriptors
    artwork/
      ...                         artwork-specific draw functions
  controls/
    bindings.js                   DOM event to state-command mapping
  capture/
    hooks.js                      frame tap, metadata, and MediaStream adapter
```

The actual implementation may collapse very small files, but it should preserve the ownership boundaries. `main.js` may compose modules; it should not contain artwork algorithms, shader source, or control-specific behavior.

## Runtime contracts

### Artwork descriptor

Descriptors are data plus factory references. They are the gallery's stable extension point.

```js
{
  id: 'tidal-ink',
  title: 'Tidal Ink',
  description: '...',
  tags: ['water', 'organic'],
  defaults: {
    seed: 104729,
    water: true,
    ascii: false,
    quality: 'balanced'
  },
  capabilities: {
    webgl2: true,
    canvas2d: true,
    ascii: true,
    capture: true
  },
  createSimulation: (context) => simulation,
  createRenderer: (context) => renderer
}
```

Descriptors must not hold live mutable state. `createSimulation` and `createRenderer` receive an instance context containing the seed, dimensions, quality, capability profile, and immutable configuration. The active instance owns the returned objects and disposes them on replacement.

### Simulation contract

Each simulation implements:

```text
create(context) -> simulation
reset(seed, context) -> void
step(fixedDt, frameIndex) -> void
snapshot() -> immutable-or-reusable snapshot
dispose() -> void
```

`step` is the only method that mutates model state. `snapshot` contains render-ready values such as positions, colors, scalar fields, and flags. It should use reusable typed arrays or stable objects where practical; a new deep object per animation frame is discouraged. The simulation owns no WebGL objects and may be run headlessly.

### Renderer contract

The renderer receives a snapshot and presentation settings:

```text
resize(pixelWidth, pixelHeight, devicePixelRatio) -> void
render(snapshot, renderContext) -> frameResult
captureSource() -> Canvas | ImageBitmap | VideoFrame-like frame handle
dispose() -> void
```

`renderContext` contains the frame index, simulation time, seed, active effects, quality, and capture intent. A renderer may use WebGL2 or Canvas2D, but the app does not branch on artwork internals. `frameResult` reports the logical frame id, target size, and whether ASCII/water passes were applied.

### Capture contract

Capture is an observer/adapter, not a second renderer. The hooks expose:

- `beforeFrame(frameContext)` for a caller to request an exact frame or disable interpolation.
- `afterFrame(frameResult)` for metadata and screenshot/frame extraction.
- `createStream({ fps })` backed by the visible canvas when `captureStream` is available.
- `getFrameMetadata()` containing artwork id, seed, frame index, simulation time, size, DPR, quality, and enabled effects.

Capture must never advance the simulation implicitly. A deterministic still capture sequence is: reset with seed, set fixed timestep, step to requested frame, render, then read the capture source. The UI can expose a PNG action using `canvas.toBlob`; a video workflow can consume the stream externally.

## Frame lifecycle

The app lifecycle is explicit:

1. Read the selected descriptor and normalized UI state.
2. Dispose the prior artwork instance, including GPU resources and event subscriptions.
3. Create a named PRNG root from the seed and derive stable substreams.
4. Create simulation and renderer instances with the current capability profile.
5. On each animation tick, clamp elapsed wall time, accumulate it, and run zero or more fixed simulation steps. Cap catch-up steps to avoid a spiral of death.
6. Ask the simulation for a snapshot without allowing the renderer to mutate it.
7. Render the artwork into the offscreen scene target.
8. Apply the water composite if enabled and supported.
9. Sample the scene for ASCII at a bounded grid if enabled. Prefer GPU/downsampled input or a low-frequency readback; never read the full device-resolution buffer every frame for the ASCII path.
10. Present the final result to the visible canvas and notify capture hooks with the same frame identity.
11. On tab visibility loss, pause or reduce work according to the control state; on return, discard excessive elapsed time rather than simulating an unbounded backlog.

The simulation timestep is independent of display refresh. Rendering may happen once per browser animation frame, even when no simulation step occurred. A paused frame can be rendered again after a resize or control change without changing logical state.

## WebGL2 and offscreen scene design

### Targets and resource ownership

The WebGL2 renderer owns:

- the visible canvas context;
- one offscreen scene framebuffer with a color texture and optional depth/stencil attachment;
- a water-pass program and fullscreen geometry;
- artwork-specific programs and buffers;
- optional low-resolution ASCII source target;
- a resource registry for deterministic cleanup.

The offscreen scene texture should use a bounded internal resolution derived from the quality setting and device-pixel ratio. Resize is transactional: allocate the replacement target, validate completeness, swap it in, then delete the old target. This prevents a failed allocation from destroying the last valid frame.

The scene pass clears and renders only the current artwork. The water pass samples the scene texture and uses a deterministic displacement function from `(uv, simulationTime, seed-derived parameters)`. It should avoid feedback from the previous visible frame unless an artwork explicitly owns a bounded history buffer; temporal feedback is not part of the shared baseline.

### WebGL2 failure and context loss

At startup, probe WebGL2 and required extensions/capabilities before constructing GPU-dependent artwork state. If WebGL2 is unavailable, the shell should:

- keep gallery navigation and deterministic simulation available;
- select the descriptor's Canvas2D fallback when `capabilities.canvas2d` is true;
- disable water when it requires WebGL2;
- replace unsupported ASCII/capture controls with a clear disabled state rather than throwing.

On `webglcontextlost`, prevent default where appropriate, pause rendering, show a recoverable status, and rebuild resources on `webglcontextrestored` from the current descriptor, seed, dimensions, and logical snapshot. If restoration fails, remain on the fallback path. The simulation must not own handles that become invalid during context loss.

## ASCII sampling

ASCII is a presentation mode over the offscreen scene, not an artwork-specific algorithm. The sampler takes a source rectangle and target cell size, samples luminance (with an optional color quantization mode), maps it to a configurable ordered glyph ramp, and returns a reusable grid buffer. Character aspect ratio must be accounted for so square scene pixels do not become vertically stretched text.

Default safeguards:

- maximum cell count, configurable by quality;
- no full-resolution `readPixels` on every frame;
- reuse of the typed-array/grid storage after resize;
- sampling only when the scene or relevant controls changed, unless the active artwork needs continuous animation;
- explicit `preserveDrawingBuffer` choice for capture rather than enabling it globally.

The sampler may render the glyphs as a WebGL overlay for capture fidelity or as a DOM `<pre>` layer for simpler text selection. The descriptor declares the preferred mode; the capture hook records which mode was used. The first implementation should prefer a canvas/WebGL overlay for consistent screenshots and use DOM text only as an accessibility companion or fallback.

## Eight artwork descriptors

These are the initial content slots. They establish variety without requiring eight unrelated renderer architectures. Each descriptor must still obey the same simulation/renderer contracts.

| ID | Working title | Simulation emphasis | Presentation emphasis |
| --- | --- | --- | --- |
| `tidal-ink` | Tidal Ink | advected particles and curl-noise field | ink-like offscreen scene with optional water |
| `glass-garden` | Glass Garden | deterministic branching growth and bloom phases | translucent layered forms; ASCII-friendly silhouettes |
| `orbit-lanterns` | Orbit Lanterns | seeded orbital bodies with bounded trails | additive light points and trail compositing |
| `moss-circuit` | Moss Circuit | cellular growth over a sparse graph | green field, node pulses, and low-frequency ASCII |
| `ember-drift` | Ember Drift | particle advection, decay, and respawn | warm particle field with water disabled by default |
| `moonlit-rings` | Moonlit Rings | coupled radial oscillators | concentric geometry and subtle refraction |
| `paper-wind` | Paper Wind | ribbon segments driven by deterministic gusts | flat shaded ribbons; Canvas2D fallback required |
| `deep-field` | Deep Field | seeded star field with slow parallax layers | dark scene with optional water and high-contrast ASCII |

The descriptor table is the only place the gallery needs to know that there are eight initial artworks. Artwork implementations should not import the gallery, controls, or capture modules.

## Controls and state

Use one serializable application state object as the source of truth. Suggested fields:

```text
artworkId, seed, playing, waterEnabled, asciiEnabled,
quality, visible, captureMode, showDiagnostics
```

Controls dispatch semantic commands such as `selectArtwork`, `setSeed`, `togglePlaying`, `setQuality`, `toggleWater`, `toggleAscii`, `reset`, and `requestCapture`. They should not call renderer methods directly. The gallery applies the command, normalizes dependent settings against descriptor capabilities, and either updates the live instance or recreates it when a boundary changes.

Seed input accepts an integer or a stable string-to-seed hash. Display the normalized seed so a saved URL or capture metadata can reproduce the state. If URL state is added, keep it as a shallow serialization of the state object; do not make URL parsing a second state store.

The control layer owns DOM listeners and removes them when the application is disposed. Keyboard shortcuts are optional and must have visible control equivalents. Status messages should expose unsupported WebGL2, context loss, capture failure, and invalid seed input without logging sensitive or noisy per-frame data.

## Determinism model

Determinism is defined at three levels:

1. **Logical:** same descriptor, seed, fixed timestep, and frame count produce the same simulation snapshot in the same JavaScript runtime.
2. **Resource:** random substreams are named and derived from stable labels; resource creation order is not used as a seed.
3. **Capture:** metadata records enough state to replay the logical frame sequence.

Rules:

- no `Math.random()` in simulation or artwork rendering;
- no direct `Date.now()`/`performance.now()` reads outside the app clock;
- no random values generated during `render` that affect future simulation;
- stable iteration order for arrays and descriptor registries;
- bounded floating-point accumulators and normalized angles where long runs could drift;
- reset reinitializes all simulation state, substreams, frame index, and capture metadata.

Cross-device pixel equality is not promised because GPU arithmetic and font rasterization vary. A deterministic test should compare snapshots, metadata, and tolerant image characteristics rather than exact pixels across devices.

## Performance and quality policy

Quality is a small preset, not a matrix of independent knobs. Each preset controls scene resolution, particle/segment limits, ASCII grid size, and optional water iterations. The renderer must expose the effective values in diagnostics so a capture can be explained.

Keep the frame budget visible through counters for update time, render time, ASCII time, GPU target size, and dropped/capped simulation steps. Diagnostics are opt-in and should sample rather than allocate strings every frame. Prefer object pools or reusable typed arrays for high-volume artwork state. A descriptor may lower its own limits through the context but must not silently exceed the app quality budget.

## Verification plan

Because the repository has no existing test harness, the first implementation should use browser-native checks and small deterministic fixtures before adding tooling:

- import every module from a static HTTP server and verify no build step is required;
- registry check: exactly eight unique descriptor IDs and valid required fields;
- simulation fixture: same seed and fixed steps produce equal snapshots; different seeds diverge;
- lifecycle check: switching artworks disposes the prior simulation, renderer, listeners, and GPU resources;
- capability check: WebGL2 unavailable, context loss, ASCII disabled, and capture unsupported all degrade without uncaught errors;
- resize check: logical state is unchanged by CSS/pixel-size changes;
- capture check: metadata frame index, seed, artwork id, size, and effect flags match the rendered frame;
- manual visual check: offscreen scene, water composite, ASCII sampling, Canvas2D fallback, pause/resume, reset, and all eight descriptors;
- performance check: verify bounded ASCII work and no unbounded fixed-step catch-up after a hidden-tab return.

Do not claim these checks pass until they have been run against the implemented repository.

## Dependencies, risks, and open decisions

### Dependencies

- A static HTTP server that serves ES modules with the correct MIME type.
- A browser with Canvas2D; WebGL2 is required only for the full water path.
- Browser support for `canvas.captureStream` if live capture is exposed.

No external service, network API, or runtime package is required by this architecture.

### Risks and mitigations

- **GPU memory pressure:** use bounded quality presets, transactional resize, and one resource registry per renderer.
- **Readback stalls from ASCII:** downsample, cap cell count, reuse buffers, and measure sampler time separately.
- **Nondeterministic art from hidden randomness:** review artwork modules for forbidden time/random APIs and test snapshots.
- **Context loss:** keep simulation independent of GPU handles and rebuild renderer resources from logical state.
- **Gallery growth causing switch complexity:** require descriptor factories and a single dispose path before adding more art.
- **No-build module ergonomics:** keep imports relative and explicit; use a static server in documentation and avoid path aliases.

### Missing evidence / decisions for implementation

- Target browser matrix and minimum WebGL2 extension set are not specified.
- Final visual language, typography, and interaction copy are not specified.
- Whether ASCII must be selectable text or only a captured visual overlay is not specified.
- Whether capture means still images only or a live video workflow is not specified.
- No existing asset, shader, or performance budget was found in the repository.

Until those decisions are supplied, implement the defaults in this document and keep them behind descriptor capabilities or quality presets so they can be changed without moving the simulation/render boundary.
