# Storyboard

| t (wall-clock s) | Frame | Shared element forward |
|---|---|---|
| 0.0 | Ignition. Dashboard lights sweep green, no HUD, caption "Ignition. Dashboard lights sweep green" | the same `Car` GLTF group used post-intro |
| 1.8 | Caption: "Cockpit RPM climbs toward the limiter" | - |
| 3.4-5.6 | `live.launch` animates 0 to 0.5: the car moves off the line down the opening straight, caption "Launch. The tunnel blurs past" | `live.launch`, read by `Rig` as the pre-intro track progress |
| 5.6 | Caption: "Speed climbs through the windshield" | the same `speedKphAt` curve the HUD later reads |
| 7.4-9.6 | `live.launch` continues 0.5 to 0.72 (through the braking zone), caption "Braking zone. Time slows: tires, brakes, aero vectors" | the same chase camera, same track curve |
| 9.6-11.8 | `live.launch` continues to 0.9, caption "The camera rises above the circuit" | the camera's height offset grows relative to the car |
| 11.8 | Caption: "The circuit line straightens into the telemetry curve" | the track `TubeGeometry` the HUD's section rail will reference by name |
| 13.4 | Light mask expands, revealing the HUD at `start` | the same `--mask` mechanism as every blueprint in this volume |

**Reduced motion** replaces the above with three static captioned frames (Ignition, Launch, Telemetry).
