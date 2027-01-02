"use client";

/** Start signal shared by the loading screen and the hero. */
let open = false;
const waiting = new Set<() => void>();

/** Runs cb when the loading screen starts to open (at once if there is none). Returns a cancel function. */
export function onOpen(cb: () => void) {
  if (open || !document.documentElement.classList.contains("is-loading")) {
    cb();
    return () => {};
  }
  waiting.add(cb);
  return () => { waiting.delete(cb); };
}

export function openSite() {
  open = true;
  waiting.forEach((cb) => cb());
  waiting.clear();
}

let done: () => void = () => {};
/** Resolves when the 3D city is built, so the first view opens without a stutter. */
export const cityReady = new Promise<void>((r) => { done = r; });
export const markCityReady = () => done();
