import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";

import { fieldState } from "./field-state";

/** Smooth scrolling plus the scroll-driven hero timeline. */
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

    const ctx = gsap.context(() => {
      gsap.to(fieldState, {
        wave: 1,
        ease: "none",
        scrollTrigger: { trigger: "#top", start: "top top", end: "60% top", scrub: 0.6 },
      });
      gsap.to(fieldState, {
        settle: 1,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-field-targets]",
          start: "top 96%",
          end: "top 50%",
          scrub: 0.6,
        },
      });
      if (!reduce) {
        gsap.to("[data-hero-content]", {
          yPercent: -6,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: "#top", start: "30% top", end: "90% top", scrub: true },
        });
      }
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      fieldState.wave = 0;
      fieldState.settle = 0;
    };
  }, []);
}
