# QA report

Run on Apple M3 Pro, Chrome (stable), Playwright 1.63, WebGL through SwiftShader. Last full run: 19 e2e passed, 14 unit/API tests passed.

| Matrix row | Covered by | Result |
|---|---|---|
| Intro: first load, skip, reduced motion | demo walk, "reduced motion" test | pass |
| Input: click, keyboard | section rail, "keyboard-only" nav test (waits for HUD + hydration first) | pass |
| Telemetry actually changes, not just the readout | "car actually moves" pixel-sample check | pass |
| Input: empty/invalid | idempotent notes POST, bad `t` query, tested in `apps/api/test/api.test.ts` | pass |
| Responsive | 375 px: HUD and telemetry visible | pass (one size) |
| Motion: reduced | static keyframe list, no GSAP timeline mounted | pass |
| Graphics: success | all WebGL e2e tests | pass |
| Graphics: failure | `?gfx=off` swaps to the poster with zero canvas elements | pass |
| Graphics: slow GPU | SwiftShader median frame 16.7 ms | pass as a bound |
| Visual regression | 8 sections against the poster fallback | pass |
| Performance | `tests/e2e/performance.spec.ts` | pass |

**Three real bugs found during the manual visual check, none caught by the initial test suite:**

1. **Scale.** The car was scaled by a leftover flat `0.5` instead of the scene's `U = 1/40` unit conversion, rendering it roughly 20x too large and filling the frame with a dark, nearly motionless wall.
2. **Missing Suspense boundary.** `useLoader(GLTFLoader, ...)` suspends; with no `<Suspense>` wrapping the car, its meshes still mounted into the scene graph (draw-call counts looked correct) but the `useFrame` position update never ran before the boundary resolved, so the car sat frozen at the origin regardless of the selected lap section.
3. **Camera lerp that could not converge in the test environment.** The headless Playwright/SwiftShader session rendered as few as two frames over several real seconds; an exponential camera-position lerp tuned for continuous 60 fps never reached its target within any reasonable wait. Fixed by snapping the camera to its target every frame (no easing needed for a fixed chase cam), which also simplified the code.

All three were found by comparing actual screenshots against the formula's expected effect, the same diagnostic method documented in earlier blueprints of this volume. Worth adding to a future pass: a bounding-box sanity check and a "canvas pixels change over N real-time seconds" smoke test that would have caught bug 3 automatically.
