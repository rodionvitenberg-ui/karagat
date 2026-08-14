/**
 * Admin design tokens — Karagat Admin.
 * Mirrors the site palette: deep navy/ink, cream, warm accent.
 * These values are reused across admin components and pages.
 */

export const adminColors = {
  /** Deep ink / navy — main surfaces */
  ink: "#03090D",
  inkSoft: "#0B1419",
  inkRaised: "#122028",
  /** Cream / off-white — text on dark, light surfaces */
  cream: "#FFFEFD",
  creamDim: "rgba(255, 254, 253, 0.72)",
  creamMuted: "rgba(255, 254, 253, 0.5)",
  /** Warm accent — Karagat yellow */
  accent: "#B78B45",
  accentSoft: "rgba(183, 139, 69, 0.18)",
  /** Status */
  success: "#4CAF50",
  warning: "#FFB300",
  danger: "#E53935",
  /** Borders */
  border: "rgba(255, 254, 253, 0.12)",
  borderStrong: "rgba(255, 254, 253, 0.22)",
} as const;

export const adminFonts = {
  /** Site body stack */
  sans: `'Jost', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`,
  /** Site display stack */
  display: `'Cormorant Garamond', Georgia, serif`,
  mono: `'JetBrains Mono', 'SFMono-Regular', Consolas, monospace`,
} as const;