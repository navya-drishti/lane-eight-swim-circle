# Roadmap

Paused: workspace credits ran out during the refinement pass (brief: "Refine the existing Lane8 site"). Nothing below has been checked in the browser yet.

Done in code, unchecked:
- Fixed 3D water scene (`WaterScene.tsx` via `WaterBackdrop.tsx`): low-intensity caustics, camera journey, ~6,000-point surface sheet, bubbles, finish wall, veil overlay, static fallback
- Product section: 8-lane 3D pool (`PoolScene.tsx`), swimmer on scroll, cards on dark glass lighting in sequence, flat fallback
- `shared.tsx`: `RevealHeading` (line-by-line blur reveal), `Tilt` (8° + glare), `SectionHeader` `split`
- Old `LaneLines` / `WaterField` / `water-shader` removed

- [ ] Check water scene, particles and pool in the browser (1440, 810, 390); tune brightness and contrast
- [ ] Mount `SiteEffects.tsx` in `routes/index.tsx` and add its CSS (`scroll-lane`, `cursor-ring`, `btn-fx`); add `data-magnetic` + `btn-fx` to buttons
- [ ] Other sections: `section-pad` padding, dark glass (`bg-background/55 backdrop-blur-lg`), remove BeforeAfter `bg-midnight border-y`, FinalCta flat wash, hero marquee borders
- [ ] Before/After: `id="journey"`, split header, ~560px stage with deeper z and cursor tilt, snap animation, "6 places, 1 record" counter
- [ ] Meet Day: heading on dark glass, smooth swimmer transitions
- [ ] Tilt on mockups/cards (Perspectives, Trust, Meet Day phone), hero glare, `data-hero-parallax` on hero dashboard and chips
- [ ] Update AGENTS.md project rules (they still name the removed `ParticleField.tsx`) and the design memory (no background lane lines, dark glass cards, red/white/blue rope floats)
