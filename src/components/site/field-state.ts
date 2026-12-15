// Scroll progress shared between GSAP ScrollTrigger (writer) and the 3D particle field (reader).
export const fieldState = {
  /** 0 = pool lanes, 1 = wave */
  wave: 0,
  /** 0 = wave, 1 = settled around the next section's cards */
  settle: 0,
};
