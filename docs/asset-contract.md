# Asset contract

## car.glb
Root empty `Car`. `CarBody`, `Cockpit`, `Nose`, `RearWing`, `FrontWing`, `WheelFL/FR/RL/RR` share one pivot, exported with transforms applied. The browser loads the whole hierarchy once (`GLTFLoader`, cloned) and drives one `THREE.Group` per frame: position along the closed track curve, `lookAt` the next curve point for heading, and a small roll proportional to the current lateral g. No per-wheel steering or suspension; this is a telemetry demo, not a physics sim.

## tire.glb
Root empty `Tire` with `TireTread`, `TireRim`. Built and validated but not loaded by the web app in this slice; kept for a future brake/tire detail panel (the book's braking-zone visuals are represented by the telemetry readout, not a second 3D asset).

## A scale bug found and fixed
The scene is built in scene units where `U = 1/40` converts meters (the track waypoints, taken straight from the circuit layout in meters) to scene space. `model/build.py` builds the car in real meters (a ~2.6 m wedge body). The first pass scaled the loaded car group by a flat `0.5`, a leftover from an earlier draft, instead of by `U`: the car rendered roughly 20x too large relative to the 0.035-scene-unit-radius track tube, filling the frame with a near-black, nearly stationary wall. Fixed by scaling the car group by `U` to match the track's own unit convention.

## A visibility bug found and fixed
`useLoader(GLTFLoader, ...)` suspends via React Suspense. The car was mounted directly under the `Canvas` with no `<Suspense>` boundary, so the thrown loading promise had no boundary to catch; the car's meshes still ended up in the Three.js scene graph (draw calls counted them) but the per-frame position update in `useFrame` never ran before the boundary resolved, leaving the car parked at the origin regardless of which lap section was selected. Fixed by wrapping `<Car />` in `<Suspense fallback={null}>`.

## A camera-smoothing bug found and fixed
The original chase camera eased toward its target position with an exponential lerp keyed off `useFrame`'s per-frame `dt`. In this project's headless Playwright/SwiftShader test environment, the render loop was observed to produce as few as two actual frames across several real seconds (software rendering + Chromium backgrounding a non-visible headless surface), so a lerp tuned for 60 fps real time never converged within any reasonable test wait. Real browsers render continuously and would not hit this, but the fix removes the risk entirely: the camera snaps directly to its computed position and look-at target every frame instead of easing, which is simpler and no worse to look at for a fixed chase cam.
