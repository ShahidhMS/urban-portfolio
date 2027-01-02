"use client";

import { useSyncExternalStore } from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before a, 1 after b, smooth in between. */
export const ramp = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const PINNED = "(min-width: 1000px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)";

/**
 * True on laptop-sized screens without "reduce motion": scenes pin and play with the scroll.
 * False on phones and for reduced motion: the same content as simple lists.
 */
export function usePinned() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(PINNED);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(PINNED).matches,
    () => false
  );
}

const STILL = "(prefers-reduced-motion: reduce)";

/** True when the visitor asked for less motion (false in the prebuilt HTML, so both always match). */
export function useStill() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(STILL);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(STILL).matches,
    () => false
  );
}
