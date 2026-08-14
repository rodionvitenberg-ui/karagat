/** Extra globals used by the Paisana motion ports (not from lenis package). */
declare global {
  interface Window {
    stopLenis?: () => void;
    startLenis?: () => void;
    paisanaReinitAnimations?: () => void;
  }
}

export {};
