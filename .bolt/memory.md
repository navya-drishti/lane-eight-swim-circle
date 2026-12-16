# Project memory

## Product intent & audience

- Marketing/landing page for a swimming-themed product ("Every swim has a story."), targeting swimmers/teams; includes a "Request a demo" CTA.
- Full page structure: Navbar → Hero (dashboard mockup + marquee) → Product (Train/Track/Improve/Compete) → Perspectives (Who-it's-for tabs, id `who`) → BeforeAfter (draggable divider, id `journey`) → Video Coaching → Meet Day → Trust → FAQ → Final CTA (with minimal footer).
- All navbar link targets resolve to real sections; FAQ and demo request sections are built (final CTA holds the demo CTA buttons).
- Unreleased features (parent dashboards, meet-day simulator) are tagged with a "Preview" tag.

## Brand personality & voice

- Calm, premium, aquatic; evokes competitive swimming (lane ropes, pool water).
- Slow, serene motion rather than flashy effects; FAQ answers written to be clear and honest.

## Visual design & UX direction

- Water backdrop: the project pivoted from the plain-WebGL caustics shader back to a three.js-based 3D water scene — a scrollable "water world" behind the page; newer scene files depend on three.js rendering libraries (reinstalled after they had been removed).
- Product section includes a 3D pool scene (three.js).
- Palette: deep navy `#060D1F` base, electric blue `#2F6BFF`, aqua `#2EE6D6`, soft white highlights.
- Mouse movement creates gentle ripples; scrolling adds depth/darkness to the water.
- Dark gradient overlay behind hero headline for readability; Final CTA sits on deep navy with the water effect dimmed.
- Fallbacks: CSS animated gradient on mobile, `prefers-reduced-motion`, and when WebGL/3D is unavailable.
- Performance conventions: pixel ratio capped, animation pauses off-screen/hidden; effects read scroll position.
- Section patterns to reuse: interactive mock hardware (mock video player, phone mockup for notifications), swimmer selector (3 sample swimmers), search + topic chips + suggested-question affordances, expanding accordion answers, empty state copy "No answer yet. Ask us.", placeholder content labelled "sample".

## Decisions, constraints & rationale

- History: removed particle-wave components and three.js earlier in favor of a plain-canvas WebGL shader; later the page was rewired to new three.js scene files (scrollable water world + pool scene), so three.js was reinstalled. Prior shader-specific fixes (attribute/uniform errors) may no longer apply.
- Water always rendered behind the hero (no visibility toggle); readability via headline gradient.
- Do not redesign or rewrite sections that already work — fixes scoped to errors and wiring.
- Fixed a Vite error overlay caused by missing three.js dependencies for the new scene files; restored packages, verified build + type check pass and preview loads.
- Hydration mismatch seen earlier is dev-only; not a blocker.

## Open questions & assumptions

- Visual quality of the new three.js water scene (strength, brightness, scroll response) not yet reviewed; treat as tunable.
- Whether the water backdrop spans the whole page as one shared scene (including dimmed Final CTA) — verify against the new 3D implementation.
- Earlier shader-era conventions (pixel ratio cap, ripple uniforms) may have been superseded by the three.js scenes — confirm what's still in effect.
- Video player uses a stock underwater photo as poster frame — needs a real clip/asset swap.
- FAQ empty-state email is a placeholder pending real contact details.