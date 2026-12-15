import { lazy, Suspense, useEffect, useState } from "react";

import { LaneLines } from "./LaneLines";

const WaterField = lazy(() => import("./WaterField").then((m) => ({ default: m.WaterField })));

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl") ?? canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}

/**
 * Fixed pool-water layer behind the page: a WebGL caustics shader on desktop,
 * a CSS animated gradient on mobile, for reduced motion, or when WebGL is missing.
 * Eight faint lane lines float above the water in both cases.
 */
export function WaterBackdrop() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(!mobile.matches && !reduce.matches && supportsWebGL());
    update();
    mobile.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      mobile.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0" data-water-field={enabled ? "webgl" : "css"}>
      {enabled ? (
        <Suspense fallback={null}>
          <WaterField onReady={() => {}} />
        </Suspense>
      ) : (
        <div className="water-fallback absolute inset-0" />
      )}
      <LaneLines />
    </div>
  );
}
