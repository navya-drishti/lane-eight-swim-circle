# Project memory

## Product intent & audience

- Marketing/landing page for a swimming-themed product ("Every swim has a story."), targeting swimmers/teams; "Request a demo" CTA (final CTA holds the demo CTA buttons).
- Full page structure: Navbar → Hero (dashboard mockup + marquee) → Product (Train/Track/Improve/Compete) → Perspectives (Who-it's-for tabs, id `who`) → BeforeAfter (draggable divider, id `journey`) → Video Coaching → Meet Day → Trust → FAQ → Final CTA (with minimal footer).
- All navbar link targets resolve to real sections; FAQ and demo request sections are built.
- Unreleased features (parent dashboards, meet-day simulator) are tagged with a "Preview" tag.

## Brand personality & voice

- Calm, premium, aquatic; evokes competitive swimming (lane ropes, pool water).
- Slow, serene motion rather than flashy effects; FAQ answers clear and honest.

## Visual design & UX direction

- Backdrop architecture (recent): one shared fixed background — a single navy gradient (#060D1F → #0B1A3A) with the three.js water scene above it — and every section renders transparent over it; no per-section background washes or hard border lines. Hero marquee border lines removed. Separation via soft spacing and occasional soft card panels only.
- A dark perspective-lane colour band behind Video Coaching (part of the shared water scene's per-section colour shift) is softened to ~⅓ strength so it reads as gradual deepening; the per-section colour mixing is the single tuning point if seams remain.
- Palette: deep navy `#060D1F` base, electric blue `#2F6BFF`, aqua `#2EE6D6`, soft white highlights.
- Mouse movement creates gentle ripples; scrolling adds depth/darkness. Dark gradient overlay behind hero headline for readability.
- Particles: persist site-wide (not hero-only), slow drift + scroll-parallax rise, reduced opacity for text readability; canvas capped at 1.5x pixel ratio, pauses when tab hidden.
- Spacing rhythm: all sections use `clamp(48px, 7vw, 88px)` vertical padding; label/heading/lead gaps ~24px; no section sets `min-height: 100vh` (hero keeps full-screen height).
- Transitions: Lenis smooth scrolling; once-only fade-and-rise reveals.
- Fallbacks: CSS animated gradient on mobile, `prefers-reduced-motion`, and when WebGL/3D unavailable.
- Reusable section patterns: interactive mock hardware (mock video player, phone mockup for notifications), swimmer selector (3 sample swimmers), search + topic chips + suggested-question affordances, expanding accordion answers, empty state copy "No answer yet. Ask us.", placeholder content labelled "sample".

## Decisions, constraints & rationale

- History: original particle-wave/three.js removed in favor of a plain-canvas WebGL shader; later replaced by new three.js scene files (scrollable water world + pool scene), so three.js was reinstalled. Shader-era fixes (attribute/uniform errors) no longer apply.
- Water always rendered behind the hero (no visibility toggle); readability via headline gradient.
- Do not redesign or rewrite sections that already work — fixes scoped to errors, seams, spacing, and wiring.
- Recent pass unified the backdrop (removed Journey panel/borders, Final CTA wash + footer divider), standardized section spacing, and extended particles site-wide; type check, build, and tests pass. Copy, section order, and mockups untouched.
- Hydration mismatch seen earlier is dev-only; not a blocker.

## Open questions & assumptions

- Unverified by actual scrolling — one scroll-through needed; if a boundary still shows a faint colour step, tune the water scene's per-section colour mixing.
- Whether water spans the whole page as one shared scene (incl. dimmed Final CTA) — confirm against current 3D implementation.
- Older shader-era conventions (pixel ratio cap, ripple uniforms) may be superseded by the three.js scenes — confirm what still applies.
- Video player uses a stock underwater photo as poster frame — needs a real clip/asset swap.
- FAQ empty-state email is a placeholder pending real contact details.