import { mod } from "@reharm/theory-core";
import { lettersFor } from "../learn/stepperKeys";
import type { PenMark } from "../practice/PenKeyboard";

/*
 * The keys for "Now you play it" (docs/DESIGN.md §8): the line's own register on a short PenKeyboard,
 * and, with QWERTY input on, the computer key that plays each piano key written on it. Pure, so it is
 * tested without a DOM.
 */

const IS_BLACK = [false, true, false, true, false, false, true, false, true, false, true, false];
const black = (m: number) => IS_BLACK[mod(m, 12)];

/** The line's lowest and highest notes with room either side, snapped out to white keys. */
export function playItRange(midis: readonly number[]): { low: number; high: number } {
  let low = Math.min(...midis) - 2;
  let high = Math.max(...midis) + 2;
  while (black(low)) low--;
  while (black(high)) high++;
  return { low, high };
}

/**
 * The computer key on each play-it key: `labels` is qwerty.ts `QWERTY_LABELS` (offset from the C
 * under A → letter) and `q` its live state, so a Z / X octave shift moves the letters with it. None
 * while QWERTY is off, and none on a touch-first device (DESIGN.md §8: QWERTY prompts are omitted there).
 */
export function playItLetters(
  q: { enabled: boolean; base: number },
  touchFirst: boolean,
  low: number,
  high: number,
  labels: Readonly<Record<number, string>>,
): PenMark[] {
  if (!q.enabled || touchFirst) return [];
  return lettersFor(labels, q.base, low, high);
}
