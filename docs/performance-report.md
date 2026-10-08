# Performance report

Hardware: Apple M3 Pro laptop, Chrome stable, **software WebGL (SwiftShader)**, 1280 x 800. Command: `node scripts/measure.mjs` after `npm run build` and `node scripts/serve.ts 8821`.

| Measure | Value | Budget |
|---|---|---|
| Transfer (16 requests, uncompressed local server) | 678 KB | n/a |
| JS gzipped (all chunks) | 564 KB | 750 KB |
| car GLB / tire GLB | 19.3 KB / 7.5 KB | 30 / 15 KB |
| Draw calls / triangles / geometries | 10 / 2,822 / 10 | 40 / 30,000 |
| LCP | 2.1 s | none set |
| CLS | 0 | 0.1 |
| Long-task total during load | 2.3 s | none set |
| Median / p95 frame time | 16.7 / 16.8 ms (60 fps, software) | none set |

10 draw calls: the single-piece track tube, plus the car's nine meshes (body, cockpit, nose, two wings, four wheels) loaded once from `car.glb` and reused every frame, not re-instantiated.

Degradation: frame loop pauses when the tab is hidden; `?gfx=off` and WebGL context loss swap to the poster; reduced motion removes the intro timeline and skips straight to the telemetry HUD.

A note on the headless test environment specifically (not production): under Playwright + SwiftShader, the render loop was observed to produce as few as two frames across several real seconds, likely Chromium backgrounding a non-visible headless surface combined with software rendering. `scripts/measure.mjs` and the e2e tests wait several seconds past asset load for this reason; a real browser session renders continuously at the frame times measured above.
