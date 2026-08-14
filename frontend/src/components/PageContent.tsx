"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "@/i18n/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { destroySwiperIn, initAllBlocks } from "@/motion/blockInits";

gsap.registerPlugin(ScrollTrigger);

const INTERNAL = new Set([
  "/",
  "/rooms",
  "/gallery",
  "/about",
  "/location",
  "/book",
]);

function normalizePath(href: string): string {
  const path = href.split("?")[0].split("#")[0];
  if (!path || path === "/") return "/";
  return path.replace(/\/$/, "") || "/";
}

function teardownMount(mount: HTMLElement) {
  try {
    destroySwiperIn(mount);
    ScrollTrigger.getAll().forEach((st) => {
      if (st.trigger && mount.contains(st.trigger as Node)) {
        st.kill();
      }
    });
    gsap.killTweensOf(mount.querySelectorAll("*"));
  } catch {
    /* ignore */
  }
}

/**
 * Renders harvested HTML OUTSIDE React's tree.
 *
 * React only owns an empty host <div>. Page markup, GSAP word-splits,
 * Swiper, gallery lightbox live in an imperative child. That prevents
 * NotFoundError insertBefore/removeChild when navigating (GSAP mutates
 * nodes React would otherwise try to reconcile).
 */
export function PageContent({ html }: { html: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // Clear any leftover (Strict Mode / fast nav)
    while (host.firstChild) {
      host.removeChild(host.firstChild);
    }

    const mount = document.createElement("div");
    mount.className = "page-content";
    mount.innerHTML = html;
    host.appendChild(mount);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a) return;
      const href = a.getAttribute("href");
      if (
        !href ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("#") ||
        href.startsWith("javascript:")
      ) {
        return;
      }
      if (a.target === "_blank") return;

      const path = normalizePath(href.replace(/^\/ballena/, "") || "/");
      if (INTERNAL.has(path)) {
        e.preventDefault();
        teardownMount(mount);
        router.push(path);
      }
    };

    mount.addEventListener("click", onClick);

    const t = window.setTimeout(() => {
      // Only init if this mount is still attached
      if (mount.isConnected) initAllBlocks(mount);
    }, 0);

    const onReinit = () => {
      if (mount.isConnected) initAllBlocks(mount);
    };
    document.addEventListener("paisana:reinit", onReinit);

    return () => {
      window.clearTimeout(t);
      document.removeEventListener("paisana:reinit", onReinit);
      mount.removeEventListener("click", onClick);
      teardownMount(mount);
      // Safe detach — only if still our child
      if (mount.parentNode === host) {
        host.removeChild(mount);
      } else if (mount.parentNode) {
        mount.parentNode.removeChild(mount);
      }
    };
  }, [html, router]);

  // Empty host: React never sees page markup children
  return <div ref={hostRef} className="page-content-host" />;
}
