"use client";

import { useEffect } from "react";

/**
 * Resets scroll position on initial mount and on `pageshow` (browser back/forward).
 * Replaces the previous inline <script> in layout.tsx so React never warns
 * about script tags inside components.
 */
export function ScrollManager() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const onShow = () => window.scrollTo(0, 0);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
  return null;
}