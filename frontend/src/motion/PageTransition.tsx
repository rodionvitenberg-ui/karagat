"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "@/i18n/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function closeHeaderMenuInstant() {
  const header = document.querySelector(".block-header");
  if (!header) return;
  const menu = header.querySelector<HTMLElement>(".block-header__menu");
  const toggle = header.querySelector(".block-header__toggle");
  header.classList.remove("is-menu-open");
  if (menu) {
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    gsap.killTweensOf(menu);
    gsap.set(menu, { clearProps: "height,opacity" });
    menu
      .querySelectorAll<HTMLElement>(
        ".block-header__nav a, .block-header__social",
      )
      .forEach((el) => {
        gsap.killTweensOf(el);
        gsap.set(el, { clearProps: "opacity,transform" });
      });
  }
  if (toggle) toggle.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
  window.startLenis?.();
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}

/**
 * Thin shell: React always owns a stable <main> and only swaps {children}.
 * No delayed dual-tree, no key remount of main (that also caused races).
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;

    closeHeaderMenuInstant();

    window.scrollTo(0, 0);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).lenis?.scrollTo?.(0, { immediate: true });
    } catch {
      /* ignore */
    }

    const id = window.requestAnimationFrame(() => {
      document.dispatchEvent(new CustomEvent("paisana:reinit"));
      window.paisanaReinitAnimations?.();
      ScrollTrigger.refresh();
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).lenis?.resize?.();
      } catch {
        /* ignore */
      }
    });

    return () => window.cancelAnimationFrame(id);
  }, [pathname]);

  return (
    <main id="main" className="site-main transition-fade">
      {children}
    </main>
  );
}
