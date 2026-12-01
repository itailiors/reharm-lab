import { ink, sageInk, tint } from "../../design/tokens";

/*
 * How the line is inked, shared by the gutter overlay and the phrase ribbon so the two read as one
 * lane (lab DECISIONS.md 2026-12-01: "more separate and easy to see"). Existing theme tokens only:
 * the line is in sage ink, apart from the chord symbols (ink) and the move labels (ink-soft), and
 * heavier than the staff (1.4) and the dashed ghost. Nothing animates in a loop.
 */

/** The line's own colour: strokes, dots and note names. */
export const LINE_INK = sageInk;

/** The line as it is now. */
export const NOW_STROKE = { stroke: LINE_INK, strokeWidth: 2.6, roughness: 0.9 } as const;

/** The line dimmed to a trace while you play it. */
export const PLAY_STROKE = { stroke: ink.soft, strokeWidth: 1.6, strokeLineDash: [6, 4], roughness: 1.1 } as const;

/** The written (L0) line where the reharm leaves it: faint and dashed. */
export const GHOST_STROKE = { stroke: ink.faint, strokeWidth: 1.3, strokeLineDash: [5, 4], roughness: 0.8 } as const;

/** The lane's background: a faint sage band behind the line. */
export const LANE_FILL = tint(sageInk, 9);

/** Lead-sheet colours the line must not share (chord symbols, move labels). */
export const SHEET_INKS = { chords: ink.deep, moves: ink.soft } as const;

/** The staff's heaviest ordinary stroke (LeadSheet.tsx barlines, 1.4). */
export const STAFF_STROKE = 1.4;
