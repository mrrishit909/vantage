# VANTAGE

Motorsport telemetry, vehicle dynamics and race strategy experience (blueprint 10, Advanced Engineering Build Book Vol. VIII). Carbon fiber, telemetry, velocity. The public site is static; the Blender asset is scripted.

- Build the asset: `npm run model` (needs Blender 4.5 at ~/Applications). Then `node scripts/copy-assets.ts`.
- Data: `npm run seed` (deterministic, synthetic). Tests: `npm test` (domain + API), `npm run e2e` after `npm run build`.
- The page follows one full lap: Start, Acceleration, Braking, Turn-in, Apex, Exit, High-speed sector, Finish. Speed and g-forces are real (simplified) vehicle-dynamics formulas.
- Multi-agent is the DEVELOPMENT process (see .claude/agents); the product contains no agents.
- Everything in the UI is synthetic telemetry. Do not present it as a real car's data.
