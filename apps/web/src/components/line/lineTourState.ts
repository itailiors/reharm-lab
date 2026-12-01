/*
 * The opt-in walkthrough's step model (pure, so the rules are tested without a DOM):
 * it opens only when the viewer presses "How it works", never by itself; Skip ends it on any step;
 * Next walks the steps in order and the last one's Done ends it. Ending it either way sets `done`,
 * which linePrefs remembers, and the one-time hint goes away for good.
 */

export interface TourState {
  open: boolean;
  /** Index of the step shown while open. */
  step: number;
  /** Finished or skipped once (remembered). */
  done: boolean;
}

/** On load: closed whatever was remembered. The tour never opens by itself. */
export function tourOnLoad(done: boolean): TourState {
  return { open: false, step: 0, done };
}

/** "How it works": open at the first step (also after it was done; it is the viewer asking). */
export function tourOpen(s: TourState): TourState {
  return { ...s, open: true, step: 0 };
}

/** Next, or Done on the last of `count` steps. */
export function tourNext(s: TourState, count: number): TourState {
  if (!s.open) return s;
  if (s.step + 1 >= count) return { open: false, step: 0, done: true };
  return { ...s, step: s.step + 1 };
}

/** Skip, on any step: closed and done. */
export function tourSkip(s: TourState): TourState {
  return s.open ? { open: false, step: 0, done: true } : s;
}

/** Whether the step is the last one (its button says Done instead of Next). */
export const isLastStep = (s: TourState, count: number) => s.step >= count - 1;

/**
 * The one-time "New here?" hint beside the link: only while the tour was never taken and the hint
 * never shown before. Showing it once marks it seen, so it is shown at most once.
 */
export function hintVisible(prefs: { tourDone: boolean; hintSeen: boolean }): boolean {
  return !prefs.tourDone && !prefs.hintSeen;
}
