import type { LineVoice } from "@reharm/theory-core";
import { LEVELS } from "../../design/tokens";

/*
 * Every plain-language string of The Hidden Line's UX pass in one place (lab DECISIONS.md
 * 2026-12-01: "better explanation, maybe a tutorial ... not clog up the app"). One sentence per
 * state, short, no jargon without a gloss in the same sentence. `lineCopy.test.ts` keeps each to
 * one sentence of at most COPY_MAX characters.
 */

/** Longest a single explanation sentence may be. */
export const COPY_MAX = 120;

/** The chip in the line's own slot (the line starts hidden). */
export const CHIP = {
  show: "Show the hidden line",
  hide: "Hide line",
  /** Its tooltip while hidden: what you get if you press it. */
  showTitle: "Show one note threaded through the chords, to hear and play.",
} as const;

/** What the line is, per voice it follows. */
export const LINE_WHAT: Record<LineVoice, string> = {
  "3rd": "The line is one note inside the chords: it starts on the 3rd and steps to the closest 3rd or 7th of each next chord.",
  "7th": "The line is one note inside the chords: it starts on the 7th and steps to the closest 3rd or 7th of each next chord.",
  tenor: "The line is a middle voice of the chords that moves by the smallest step it can, often a half step or none.",
};

/** What the current dial level does to the line (the dial's own words come from `LEVELS`). */
const LEVEL_CHANGE: Record<number, string> = {
  0: "the chords as written, so this is the tune's own line.",
  1: "a chord or two is swapped, so the line takes a new note only there.",
  2: "more chords are swapped, and the line moves to new notes wherever they are.",
  3: "many chords are swapped, so the line wanders further from the written one.",
  4: "every chord that can be swapped is, so the line is mostly new notes.",
};

/** "Colour: more chords are swapped, ..." for a dial level 0-4. */
export function levelSentence(level: number): string {
  const l = Math.max(0, Math.min(4, Math.round(level)));
  return `${LEVELS[l].label}: ${LEVEL_CHANGE[l]}`;
}

/** What the faint dashed line means (shown only when there is one). */
export const GHOST_SENTENCE = "The faint dashed line shows where the line went before the chords were swapped.";

/** The opt-in walkthrough's link and the one-time hint beside it. */
export const TOUR_LINK = "How it works";
export const TOUR_HINT = "New here? Four short steps.";

/** The walkthrough, in order (lineTour.ts drives it). */
export const TOUR_STEPS: readonly { title: string; body: string }[] = [
  { title: "One note", body: "The coloured line in its own lane is one note inside each chord, drawn right under the chord names." },
  { title: "The dial", body: "Turn the reharm dial and the line redraws; the faint dashed line is where it went before." },
  { title: "Hear it", body: "Press Hear the line to hear that one note brought out over the chords." },
  { title: "Play it", body: "Press Now you play it and play each new note on your keys; a red circle marks a slip." },
];

/** The explanation shown next to the line when it is on: what it is, what the dial does, and the ghost if drawn. */
export function lineExplain(voice: LineVoice, level: number, hasGhost: boolean): string[] {
  return [LINE_WHAT[voice], levelSentence(level), ...(hasGhost ? [GHOST_SENTENCE] : [])];
}
