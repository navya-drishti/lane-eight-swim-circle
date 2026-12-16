/**
 * Scroll and pointer state shared with the WebGL scenes.
 * Written by ScrollTrigger / pointer listeners, read inside useFrame — never React state.
 */
export const field = {
  /** whole-page scroll, 0 at the top to 1 at the footer */
  progress: 0,
  /** swimmer position along the pool in the Product section, 0 to 1 */
  pool: 0,
  /** pointer in normalised device coordinates (-1..1, y up) */
  px: 0,
  py: 0,
  /** eased pointer, updated by the scene */
  sx: 0,
  sy: 0,
  /** time of the last mouse move (performance.now) and whether a mouse is over the page */
  pointerAt: -1e9,
  pointerIn: false,
  /** eased 0..1: how much the cursor currently disturbs the water */
  pointerActive: 0,
};
