# Project memory

## Product intent & audience

- Marketing/landing page for a swimming-themed product ("Every swim has a story."), targeting swimmers/teams; includes a "Request a demo" CTA.
- Full intended page structure: Navbar → Hero (with dashboard mockup + marquee strip) → Product ("From the first length to the final heat.", Train/Track/Improve/Compete cards) → Perspectives ("One platform. Different perspectives.", Who-it's-for tabs, id `who`) → BeforeAfter ("From scattered information to one connected journey.", draggable before/after divider, Journey).
- Known gaps (not built yet, navbar links point to them): FAQ section and demo request section. User has not yet asked for these.

## Brand personality & voice

- Calm, premium, aquatic; evokes competitive swimming (lane ropes, pool water).
- Slow, serene motion (20–30s cycles) rather than flashy effects.

## Visual design & UX direction

- Signature backdrop: full-page realistic pool-floor caustics via a raw WebGL fragment shader (R3F/three.js removed in favor of plain WebGL canvas).
- Palette: deep navy `#060D1F` base, electric blue `#2F6BFF` mid tones, aqua `#2EE6D6` and soft white highlights.
- Interaction model: mouse movement creates gentle expanding ripples that distort caustics then fade; scrolling slightly increases depth and darkens the water.
- 8 very faint horizontal lane lines floating above the water (`LaneLines` component kept from old particle design).
- Dark gradient overlay behind the hero headline for readability.
- Fallbacks: CSS animated gradient on mobile, `prefers-reduced-motion`, and when WebGL is unavailable.
- Performance conventions: pixel ratio capped at 1.5, animation pauses when off-screen or tab hidden; effects read scroll position directly rather than via shared scroll state.

## Decisions, constraints & rationale

- Removed all particle-wave/particle-field components and three.js dependencies; backdrop is a plain-canvas WebGL shader.
- Water is always rendered behind the hero (no lane-visibility toggle); readability handled by the headline gradient instead.
- Do not redesign or rewrite sections that already work — user explicitly wants fixes scoped to errors and wiring.
- Perspectives and BeforeAfter components were fully built but had been dropped from the page; restored to the route in order Product → Perspectives → BeforeAfter, which also fixes the navbar's `who` and `journey` link targets.
- Build, type check, and tests currently pass; preview loads cleanly.

## Open questions & assumptions

- Caustic strength/brightness not yet visually verified; treat as tunable, likely a one-line shader tweak.
- Assumed the water backdrop spans the whole page (one shared shader for hero and later sections), not per-section instances.
- Exact scroll-darkening amount is an aesthetic guess until reviewed.
- Unresolved: whether the user wants the missing FAQ and demo request sections built (navbar links currently dead targets).