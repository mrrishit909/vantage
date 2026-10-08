# Architecture

```
model/build.py ──Blender──> source.blend + exports/{car,tire}.glb + renders/poster.png
model/validate.py ─fresh-scene re-import─> exports/validation.json
data/simulators/generate.ts ──> data/generated/log.json (seeded, synthetic)
        │                              │
scripts/copy-assets.ts ──────────> apps/web/public/{data,models,posters}
                                       │
apps/web (Next.js 16 static export) ───┘      apps/api (node:http + ws) serves the same JSON on the book's /v1 contract
   App ─ store (external, useSyncExternalStore) ─ Panels (all DOM) + Scene (R3F canvas) + Intro (GSAP)
packages/domain: dynamics (section speed/lateral-g/longitudinal-g, real simplified vehicle-dynamics formulas) - pure, tested
packages/schemas: shared types + runtime validators
```

**Scroll represents track distance**, not page position. `state.t` (0..7, one unit per section: start, acceleration, braking, turn-in, apex, exit, high-speed, finish) interpolates continuously (`sectionProgress` + smoothstep) between sections, and the same `speedKphAt`/`lateralGAt`/`longitudinalGAt` functions drive the telemetry readout, the chase camera's field of view, and the car's position on the track, so the numbers and the motion can never disagree.

**Real (simplified) physics.** `maxCorneringSpeedKph(r) = sqrt(mu * g * r) * 3.6` and `lateralGAt(t) = v^2 / (r * g)` are the actual textbook circular-motion formulas, evaluated at a hand-tuned grip coefficient (`mu = 1.6`, a slick-tire-like value) and the section's cornering radius. `longitudinalGAt` is the section's `(exit - entry) / duration` velocity change over `g`. None of this is a real car's telemetry; the track layout (eight hand-authored waypoints and per-section entry/exit speeds) is fabricated to produce a plausible lap.

**Units.** `U = 1/40` scales the track's meter-space waypoints (and the Blender-built, real-world-meter car) into scene space. The car is loaded once via `GLTFLoader` and scaled by `U` to match the track; see `docs/asset-contract.md` for the bug this caused on the first pass (a flat `0.5` scale instead of `U`), and for two further rendering bugs (a missing Suspense boundary, and a camera lerp that could not converge in the test environment's throttled frame rate) found while getting the car to actually appear.

**The chase camera** reads the same closed Catmull-Rom curve the car follows, offsets behind and above the car's position along the curve's tangent, and snaps there every frame (no easing) rather than tracking an exponentially-smoothed target. Field of view widens with `speedKphAt(t)` for a simple sense of speed.

**WebGPU.** Ships WebGL2, same reasoning as the rest of the volume.

**Stack substitutions.** A full physics/suspension simulation, a real telemetry data source, and a multi-camera broadcast-style director are named implicitly by the book's brief; none are used. The car follows a fixed path with a formula-driven camera; there is no drivable input.

**Budgets** (asserted in `tests/e2e/performance.spec.ts`): car GLB < 30 KB, tire GLB < 15 KB, gzipped JS < 750 KB, draw calls < 40, triangles < 30,000.

**Not built.** Drivable controls, a multi-car field, a real telemetry feed, auth.
