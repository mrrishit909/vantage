# Motion bible

## Easing and durations
- Camera: no easing. The chase camera snaps to its computed position and look-at target every frame (see `docs/asset-contract.md` for why an exponential lerp was tried first and removed).
- Intro: `power1.inOut` throughout, consistent with the rest of the volume.

## Camera rules
- The chase camera always offsets behind and above the car along the track curve's own tangent at the car's current progress, and looks slightly ahead of the car along the same tangent. It never has an independently-authored path.
- Field of view widens with `speedKphAt(t)`, a simple, real-formula-driven sense of speed rather than a decorative zoom.

## Scroll mapping
- Wheel over the stage steps one lap section per gesture (rate-limited 700ms), identical in rate to every other blueprint in the volume.
- There are no user-adjustable simulation inputs in this blueprint (no wind/dryness-style sliders); the lap is fixed and deterministic, and the user only chooses which section's telemetry to inspect.

## Reduced-motion equivalents
- Intro: three static captioned frames.
- Post-intro: the chase camera was already a hard snap with no further equivalent needed.

## Purpose audit
Every rendered value (car position, chase-camera offset and FOV, HUD speed/lateral-g/longitudinal-g) reads from the same `sectionAt`/`speedKphAt`/`lateralGAt`/`longitudinalGAt` functions. No decorative-only animation exists in this product; the one amplification choice (track tube radius exaggerated for visibility) is documented in `docs/asset-contract.md`, not silently baked into a shader constant.
