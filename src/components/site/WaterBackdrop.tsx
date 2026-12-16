import { lazy, Suspense } from "react";

import { useWebGLMode } from "./use-webgl-mode";

const WaterScene = lazy(() => import("./WaterScene").then((m) => ({ default: m.WaterScene })));

/**
 * One fixed background behind the whole page: a single navy gradient with the 3D
 * water scene (and its drifting particles) on top when WebGL is available.
 * Sections are transparent and never draw their own background.
 */
export function WaterBackdrop() {
  const mode = useWebGLMode();

  return (
    <div
      aria-hidden
      className="page-backdrop"
      data-water-field={mode.webgl ? "webgl" : "css"}
    >
      {mode.webgl && (
        <Suspense fallback={null}>
          <WaterScene mobile={mode.mobile} />
        </Suspense>
      )}
    </div>
  );
}
