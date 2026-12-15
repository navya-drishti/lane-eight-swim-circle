import { lazy, Suspense, useEffect, useState } from "react";

const ParticleField = lazy(() => import("./ParticleField"));

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Fixed 3D layer behind the page. Stays empty on mobile and for reduced motion. */
export function ParticleBackdrop({ onReadyChange }: { onReadyChange: (ready: boolean) => void }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const on = !mobile.matches && !reduce.matches && supportsWebGL();
      setEnabled(on);
      if (!on) onReadyChange(false);
    };
    update();
    mobile.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      mobile.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, [onReadyChange]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0" data-particle-field={enabled ? "3d" : "off"}>
      {enabled && (
        <Suspense fallback={null}>
          <ParticleField onReady={() => onReadyChange(true)} />
        </Suspense>
      )}
    </div>
  );
}
