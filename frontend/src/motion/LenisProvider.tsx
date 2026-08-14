"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Port of paisana smooth-scroll.js — Lenis + GSAP ScrollTrigger bridge.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.075,
      duration: 1.4,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const ticker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    // Package Window.lenis type is a stub — keep real instance for our ports
    (window as unknown as { lenis: typeof lenis }).lenis = lenis;
    window.stopLenis = () => lenis.stop();
    window.startLenis = () => lenis.start();

    // Preloader locks scroll initially
    if (document.body.classList.contains("is-loading")) {
      lenis.stop();
    }

    return () => {
      gsap.ticker.remove(ticker);
      lenis.destroy();
      window.stopLenis = undefined;
      window.startLenis = undefined;
    };
  }, []);

  return <>{children}</>;
}
