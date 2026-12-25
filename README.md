# Vantage: What Happens When the Camera Loop Only Fires Twice?

A motorsport telemetry and vehicle-dynamics experience: one real (simplified) circular-motion formula drives the lap's speed, lateral g and longitudinal g, the chase camera's position, and its field of view, from a single track-progress value, and three real rendering bugs (scale, a missing Suspense boundary, a camera lerp that a throttled headless test loop could never finish) were found by actually looking at the screenshots.

- Live demo: https://mrrishit909.github.io/projects/vantage/demo/
- Case study: https://mrrishit909.github.io/projects/vantage/

## What is real and what is not

Everything is synthetic: the lap log and the track layout come from a seeded generator and a hand-authored waypoint list, not a real car's telemetry. Not built: drivable controls, a multi-car field, a real telemetry feed, auth.

## What is in the repository

One repository with the whole pipeline.
- A scripted asset: `model/build.py` builds a low-poly race car and a standalone tire, exports GLBs, renders a poster.
- A domain model: real circular-motion formulas (`v = sqrt(mu * g * r)` for max cornering speed, `v^2 / (r * g)` for lateral g) evaluated against a hand-authored eight-section track (radius and entry/exit speed per section), pure and unit-tested.
- A browser runtime where the car follows a closed Catmull-Rom curve built from the same track waypoints, a chase camera reads the identical curve and the identical `speedKphAt` function for its field of view, and the HUD reads the same three functions for its readout, so nothing can show a different lap than the numbers describe.
- An intro that climbs the RPM, launches through a tunnel, slows time in a braking zone, rises the camera, and hands off through a light mask.
- Fallbacks: poster for no WebGL, static keyframes for reduced motion.

## Stack

- Blender 4.5 (Python, headless)
- glTF / GLB
- TypeScript
- Next.js 16 (static export)
- React Three Fiber / three.js
- Catmull-Rom track curve
- GSAP
- Node (http + ws)
- OpenAPI 3.1
- Playwright
- 14 unit/API tests, 19 e2e tests

## Run it

Needs Node 24.

```
npm ci
npm run seed        # writes the seeded synthetic data
npm run typecheck
npm test            # unit and API tests
npm run build       # static export of the web app
npm run e2e         # Playwright, needs a build
```

`npm run model` rebuilds the 3D assets with Blender 4.5 in the background; the script expects Blender at `~/Applications/Blender.app`.

`apps/api` serves the same data over HTTP and WebSocket for a future server deployment; the public demo is static and does not use it.

## Documents

- [`docs/architecture.md`](docs/architecture.md)
- [`docs/asset-contract.md`](docs/asset-contract.md)
- [`docs/performance-report.md`](docs/performance-report.md)
- [`docs/qa-report.md`](docs/qa-report.md)
