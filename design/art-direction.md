# Art direction

## Concept: carbon fiber, telemetry, velocity

1. **Chosen - Race engineering dashboard.** Near-black Carbon for rest/background, Race White for structure, Signal Red for the active section and the brand mark, Telemetry Lime reserved for live numeric readouts (speed, g-forces), Electric Blue for a single accent light and focus rings, Titanium for secondary/disabled text. Reference: F1 pit-wall telemetry overlays and carbon-fiber bodywork.
2. Rejected - a warm "garage" palette (orange/yellow heat tones): too close to EMBER's ember/gold register already used earlier in the volume for an unrelated domain; VANTAGE needed a cool, precise read to feel like instrumentation rather than hazard.
3. Rejected - rounded, glassmorphic panel chrome: the book's anti-slop directive and the volume's own running rule against generic glass panels ruled this out; corner-bracket telemetry-overlay framing (`.panel::before/::after`) reads as purpose-built HUD chrome instead.

## Palette (from the blueprint, used verbatim)
Carbon `#07090A`, Race White `#F3F3EF`, Signal Red `#FF2B2B`, Telemetry Lime `#B6FF3B`, Titanium `#7E878A`, Electric Blue `#267BFF`.

## Typography
Monospace throughout (`ui-monospace`/SF Mono), uppercase labels with wide letter-spacing for the section rail and field labels, tabular numerals for every live readout so digits don't shift width as values change. The only all-monospace blueprint in the volume so far, deliberately distinct from EMBER's sans-serif incident register and PHANTOM's serif/italic cinematography register.

## Component grammar
Sharp corners throughout (no `border-radius` anywhere), a faint scanline texture over the whole app (`repeating-linear-gradient`), corner-bracket accents on the main panel borrowed visually from camera-viewfinder overlays rather than any card or glass pattern. No shared `.panel` chrome is reused unmodified from an earlier blueprint; the bracket corners and scanline texture are unique to VANTAGE.
