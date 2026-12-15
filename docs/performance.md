# Performance evidence

## Local verification

| Check | Result |
| --- | --- |
| Simulation unit tests | 2 passed |
| JavaScript syntax checks | Passed for all `src/` modules |
| Connected browser frame readout | 60 FPS after adaptive ASCII throttling |
| Headless Chromium capture | 10–13 FPS under software rendering |
| Fish population | 10 independent agents |
| ASCII grid | Adaptive 100–220 columns |
| WebGL2 water path | Available in the connected browser |
| Canvas fallback | Not yet implemented; graceful unsupported renderer object is present |

The readout is intentionally reported as observed, not as a synthetic benchmark. The headless result is retained because it is a useful lower-bound signal for CI-like environments; the GPU-backed browser result is the target gallery experience.
