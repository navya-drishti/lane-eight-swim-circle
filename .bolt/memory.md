# Project memory

## Product intent & audience

- Marketing/landing page for a swimming-themed product ("Every swim has a story."), targeting swimmers/teams; includes a "Request a demo" CTA.
- Full page structure: Navbar → Hero (dashboard mockup + marquee) → Product (Train/Track/Improve/Compete) → Perspectives (Who-it's-for tabs, id `who`) → BeforeAfter (draggable divider, id `journey`) → then five added sections in order: Video Coaching → Meet Day → Trust → FAQ → Final CTA (with minimal footer replacing the old page footer).
- All navbar link targets now resolve to real sections; previously missing FAQ and demo request sections are built (FAQ exists; final CTA holds the demo CTA buttons).
- Unreleased features (parent dashboards, meet-day simulator) are tagged with a "Preview" tag.

## Brand personality & voice

- Calm, premium, aquatic; evokes competitive swimming (lane ropes, pool water).
- Slow, serene motion (20–30s cycles) rather than flashy effects; FAQ answers written to be clear and honest.

## Visual design & UX direction

- Signature backdrop: full-page realistic pool-floor caustics via a raw WebGL fragment shader (three.js removed; plain WebGL canvas).
- Palette: deep navy `#060D1F` base, electric blue `#2F6BFF`, aqua `#2EE6D6`, soft white highlights.
- Mouse movement creates gentle expanding ripples distorting caustics; scrolling slightly increases depth and darkens water.
- 8 faint horizontal lane lines floating above the water (`LaneLines` component kept from old particle design).
- Dark gradient overlay behind hero headline for readability.
- Final CTA sits on deep navy with the water effect dimmed.
- Fallbacks: CSS animated gradient on mobile, `prefers-reduced-motion`, and when WebGL is unavailable.
- Performance conventions: pixel ratio capped at 1.5, animation pauses off-screen/hidden; effects read scroll position directly.
- Established section patterns to reuse: interactive mock hardware (mock video player, phone mockup for notifications), swimmer selector (3 sample swimmers), search + topic chips + suggested-question affordances, smooth expanding accordion answers, empty state copy "No answer yet. Ask us.", placeholder content labelled "sample".

## Decisions, constraints & rationale

- Removed all particle-wave/field components and three.js dependencies; backdrop is a plain-canvas WebGL shader.
- Water always rendered behind the hero (no visibility toggle); readability handled by the headline gradient.
- Do not redesign or rewrite sections that already work — fixes scoped to errors and wiring.
- Fixed two water-shader compile errors (missing `position` attribute, `vec2`/`vec4` ripple uniform mismatch) that broke the WebGL backdrop.
- Reported hydration mismatch is development-only and doesn't affect the production build the preview serves; not treated as a blocker.
- Build, type check, and tests pass; preview loads cleanly.

## Open questions & assumptions

- Caustic strength/brightness not yet visually verified; treat as tunable (likely one-line shader tweak).
- Assumed the water backdrop spans the whole page (one shared shader for all sections, including dimmed Final CTA), not per-section instances.
- Exact scroll-darkening amount is an aesthetic guess until reviewed.
- Video player uses a stock underwater photo as poster frame — needs a real clip/asset swap.
- FAQ empty-state email is a placeholder pending real contact details.