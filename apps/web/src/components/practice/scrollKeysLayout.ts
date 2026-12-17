/** The phone keyboard's range and key size (ScrollKeys), kept pure so they can be tested. */

const A0 = 21;
const C8 = 108;

/**
 * From a C below the lowest note to a B above the highest (a note on a C or a B gets the next
 * octave, so it never sits at the very edge), and never less than two octaves: the extra octave
 * goes above, or below when the top of the piano is in the way.
 */
export function phoneKeyRange(notes: number[]): { low: number; high: number } {
  let low = Math.floor((Math.min(...notes) - 1) / 12) * 12;
  let high = Math.ceil((Math.max(...notes) + 2) / 12) * 12 - 1;
  while (high - low + 1 < 24) {
    if (high + 12 <= C8) high += 12;
    else low -= 12;
  }
  return { low: Math.max(A0, low), high: Math.min(C8, high) };
}

/**
 * Narrowest white key a fingertip still hits; widest before the docked keys (which grow taller
 * with their width) eat more than a third of a phone screen.
 */
export const MIN_KEY_PX = 28;
export const MAX_KEY_PX = 40;

/**
 * White-key width in CSS px: as wide as a finger wants, but narrow enough that the whole voicing
 * (plus half a key either side) fits the visible strip, so no note of it is ever scrolled away.
 */
export function phoneKeyWidth(viewPx: number, voicingWhites: number): number {
  if (!viewPx) return 40;
  const fit = Math.floor(viewPx / (voicingWhites + 1));
  return Math.max(MIN_KEY_PX, Math.min(MAX_KEY_PX, fit));
}

const IS_BLACK = [false, true, false, true, false, false, true, false, true, false, true, false];
const whitesBetween = (a: number, b: number) => {
  let n = 0;
  for (let m = a; m <= b; m++) if (!IS_BLACK[m % 12]) n++;
  return n;
};

/**
 * The notes to keep in view: the whole shape when it fits the strip at the narrowest key, or else
 * the shape without its lowest note (the bass is named in the hands line and optional for grading;
 * the strip still scrolls to it).
 */
export function phoneFocus(viewPx: number, notes: number[]): number[] {
  if (!viewPx || notes.length < 2) return notes;
  const sorted = [...notes].sort((a, b) => a - b);
  const fits = (ns: number[]) => whitesBetween(ns[0], ns[ns.length - 1]) * MIN_KEY_PX <= viewPx;
  return fits(sorted) ? sorted : sorted.slice(1);
}

/** A key's centre, in white-key widths from the strip's left edge (a black key sits on the line between two whites). */
export const keyCentre = (low: number, m: number) => whitesBetween(low, m - 1) + (IS_BLACK[m % 12] ? 0 : 0.5);
