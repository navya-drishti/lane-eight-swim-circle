import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";

import { field } from "./field-state";

/** Smooth scrolling, the scroll progress the water scene reads, and the hero parallax. */
export function useScrollScene() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lenis: Lenis | undefined;
    const tick = (time: number) => lenis?.raf(time * 1000);
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.1, anchors: { offset: -88 } });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const root = document.documentElement;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      field.px = (e.clientX / window.innerWidth) * 2 - 1;
      field.py = -((e.clientY / window.innerHeight) * 2 - 1);
      field.pointerAt = performance.now();
      field.pointerIn = true;
    };
    const leave = () => {
      field.pointerIn = false;
    };
    window.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", leave);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          field.progress = self.progress;
          root.style.setProperty("--scroll", self.progress.toFixed(4));
        },
      });

      if (!reduce) {
        const hero = { trigger: "#top", start: "top top", end: "bottom top", scrub: true };
        gsap.to("[data-hero-content]", {
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: "#top", start: "35% top", end: "95% top", scrub: true },
        });
        // dashboard and chips sit at different depths, so they travel at different speeds
        gsap.utils.toArray<HTMLElement>("[data-hero-parallax]").forEach((el) => {
          gsap.to(el, { y: Number(el.dataset["heroParallax"] ?? 0), ease: "none", scrollTrigger: hero });
        });
      }
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      window.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, []);
}
