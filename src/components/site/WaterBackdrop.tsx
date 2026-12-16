import { lazy, Suspense } from "react";

import { useWebGLMode } from "./use-webgl-mode";

const WaterScene = lazy(() => import("./WaterScene").then((m) => ({ default: m.WaterScene })));

/**
 * One fixed water world behind the whole page. With WebGL it is a 3D scene the camera
 * travels through on scroll; otherwise (or for reduced motion) a static gradient with soft CSS caustics.
 * A vignette and a top-to-bottom gradient sit above it so text stays readable.
 */
export function WaterBackdrop() {
  const mode = useWebGLMode();

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0"
      data-water-field={mode.webgl ? "webgl" : "css"}
    >
      <div className="water-static absolute inset-0" />
      {mode.webgl && (
        <Suspense fallback={null}>
          <WaterScene mobile={mode.mobile} />
        </Suspense>
      )}
      <div className="water-veil absolute inset-0" />
    </div>
  );
}
