import { useSyncExternalStore } from "react";

/*
 * What the device can do, read from CSS media queries so it follows reality (an iPad that
 * gains a Magic Keyboard, a window dragged narrower) instead of user-agent guesses.
 */

const subscribe = (query: string) => (fn: () => void) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const m = window.matchMedia(query);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
};
const snapshot = (query: string) => () => typeof window !== "undefined" && !!window.matchMedia?.(query).matches;

/** A media query as live React state. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(subscribe(query), snapshot(query), () => false);
}

/** Phone-width layout (below Tailwind's `sm`). */
export const NARROW = "(max-width: 639.98px)";
export const useNarrow = () => useMediaQuery(NARROW);

/** A tablet in portrait (or a narrow window): the moves sit beside the lead sheet, which gets about half the width. */
export const SQUEEZED = "(min-width: 768px) and (max-width: 1023.98px)";
export const useSqueezed = () => useMediaQuery(SQUEEZED);

/**
 * Touch-first: no precise pointer anywhere (a phone, or an iPad without a trackpad). On these
 * there's no QWERTY keyboard to play, hovers don't exist and the player is probably at an
 * acoustic piano, so the Coach checks itself instead of listening.
 */
export const TOUCH_FIRST = "not (any-pointer: fine)";
export const useTouchFirst = () => useMediaQuery(TOUCH_FIRST);

/** The user asked the OS for less motion (read at the moment of animating, so it follows a change). */
export const prefersReducedMotion = snapshot("(prefers-reduced-motion: reduce)");
