# Project memory

## Product intent & audience

- Marketing/landing page with a hero and a section titled "From the first length to the final heat." — swimming-themed brand.
- Visual storytelling is central: the page's signature is a full-page animated water backdrop.

## Brand personality & voice

- Calm, premium, aquatic; evokes competitive swimming (lane ropes, pool water).
- Slow, serene motion (20–30s cycles) rather than flashy effects.

## Visual design & UX direction

- Signature backdrop: realistic pool-floor caustics via a raw WebGL fragment shader (R3F was removed in favor of plain WebGL).
- Palette: deep navy `#060D1F` base, electric blue `#2F6BFF` mid tones, aqua `#2EE6D6` and soft white highlights.
- Interaction model: mouse movement creates gentle expanding ripples that distort caustics then fade; scrolling slightly increases depth and darkens the water.
- 8 very faint horizontal lane lines floating above the water (kept as a component from the old particle design).
- Dark gradient overlay behind the hero headline for readability.
- Fallbacks: CSS animated gradient on mobile, `prefers-reduced-motion`, and when WebGL is unavailable.
- Performance conventions: pixel ratio capped at 1.5, animation pauses when off-screen or tab hidden; effects read scroll position directly rather than via shared scroll state.

## Decisions, constraints & rationale

- Removed all particle-wave/particle-field components and three.js dependencies; backdrop is a plain-canvas WebGL shader with a `LaneLines` fallback component.
- Water is always rendered behind the hero (no lane-visibility toggle); readability handled by the headline gradient instead.
- Keep all text, sections, and layout unchanged when swapping backgrounds.
- Refined caustic intensity pending visual check in browser — treat as tunable, likely a one-line shader tweak.

## Open questions & assumptions

- Caustic strength/brightness not yet visually verified; user may want tuning.
- Assumed the water backdrop should span the whole page (both hero and "final heat" section share one shader), not per-section instances.
- Exact scroll-darkening amount is an aesthetic guess until reviewed.