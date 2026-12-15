# Lane Eight Swim Circle

Build a premium, immersive, scroll-driven marketing website for "Lane8", a connected
swimming platform for swimmers, coaches, parents and clubs.

Tagline: "Every swim has a story. Make every improvement count."
Sub-line: "One connected platform for the people behind every swimmer."

TECH STACK
React + TypeScript + Tailwind. Use @react-three/fiber and @react-three/drei for 3D,
GSAP with ScrollTrigger for scroll animation, Lenis for smooth scrolling, and
Framer Motion for hover and layout transitions. Single-page site with a sticky nav
and anchor sections. Fully responsive. Disable heavy 3D on mobile and for
prefers-reduced-motion, using a lighter 2D fallback.

DESIGN SYSTEM
- Colours: deep navy #060D1F (background), midnight #0B1A3A (alt sections),
  electric blue #2F6BFF (primary), aqua #2EE6D6 (accent / live data),
  cream #F4F1EA with ink #0E1320 (used ONLY inside product mockups), small red
  #E8412C (only the "8" in the logo and PB highlights)
- Fonts: Inter Tight or Satoshi-style grotesk for headings (large, tight
  tracking), Inter for body, JetBrains Mono for small uppercase labels
- Style: sports-tech, premium, wide spacing, 24px rounded cards, 1px translucent
  borders, soft blue glow. Recurring motif: 8 thin horizontal pool-lane lines.
- Avoid: circular progress rings, icon-in-circle feature grids, purple gradients,
  generic SaaS templates.

NAVBAR
Glass blur bar. Logo "Lane8." with the 8 in red. Links: Product, Who it's for,
Journey, FAQ. Primary button "Request a demo".

HERO (full screen)
A 3D particle field on a deep navy background, arranged as 8 pool lanes.
- Particles scatter away from the cursor and smoothly re-form when it leaves.
- On scroll, the particles morph into a wave, then settle into the layout of the
  next section.
- Headline "Every swim has a story." animates in line by line, then "Make every
  improvement count." fades in below in aqua.
- Two buttons: "Explore Lane8" (solid blue) and "See how it works" (outline).
- On the right, a floating cream-coloured dashboard mockup (sidebar: Home, Training
  Plan, Performance, Measurements, Videos, Competitions, Workout Library) that
  tilts in 3D toward the cursor. Floating chips drift around it: "New PB 28.41",
  "Coach feedback added", "Heat 3 · Lane 4".
- A thin marquee below: TRAIN · TRACK · IMPROVE · COMPETE.

Use sample data only; all names fictional. Build the hero first and make it
excellent before anything else.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/afe2b6c1-bb81-5833-8760-a25a748aa312).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
