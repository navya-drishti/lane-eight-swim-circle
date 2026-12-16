import { useEffect, useState } from "react";

let webglSupport: boolean | undefined;
function supportsWebGL() {
  if (webglSupport === undefined) {
    try {
      const canvas = document.createElement("canvas");
      webglSupport = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

export type WebGLMode = { ready: boolean; webgl: boolean; mobile: boolean };

/** Decided after mount: 3D runs only with WebGL and without reduced motion; mobile gets fewer particles. */
export function useWebGLMode(): WebGLMode {
  const [mode, setMode] = useState<WebGLMode>({ ready: false, webgl: false, mobile: false });

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMode({ ready: true, webgl: !reduce.matches && supportsWebGL(), mobile: mobile.matches });
    update();
    mobile.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      mobile.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  return mode;
}

/** True while the tab is visible, so canvases can stop rendering when it is hidden. */
export function usePageVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const update = () => setVisible(document.visibilityState === "visible");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}
