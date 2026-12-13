import { readJson, writeJson } from "../../storage";

/**
 * Where each MIDI note sits on the camera image. The player drags two handles onto the centres of
 * the lowest and highest keys they can see and says which notes those are; every key in between is
 * placed along that line by its position on a real keyboard (white keys evenly spaced, black keys
 * on the line between their neighbours). Points are fractions of the frame (0–1), so the same
 * calibration fits the live view, the 9:16 export and any camera resolution.
 */
export interface Point {
  x: number;
  y: number;
}
export interface Calibration {
  low: Point;
  high: Point;
  lowNote: number;
  highNote: number;
}

const BLACK = new Set([1, 3, 6, 8, 10]);
/** White keys below each pitch class within its octave (C=0 … B=6). */
const WHITES_BELOW = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];

export const isBlackKey = (note: number) => BLACK.has(((note % 12) + 12) % 12);

/** A key's centre in white-key widths from C-1: white keys at n + 0.5, black keys on the line between two whites. */
export function keyPosition(note: number): number {
  const pc = ((note % 12) + 12) % 12;
  const whites = Math.floor(note / 12) * 7 + WHITES_BELOW[pc];
  return BLACK.has(pc) ? whites : whites + 0.5;
}

/** The note's point on the frame, or null when it's outside the calibrated range. */
export function noteToPoint(cal: Calibration, note: number): Point | null {
  if (note < cal.lowNote || note > cal.highNote) return null;
  const span = keyPosition(cal.highNote) - keyPosition(cal.lowNote);
  const t = span > 0 ? (keyPosition(note) - keyPosition(cal.lowNote)) / span : 0;
  return { x: cal.low.x + (cal.high.x - cal.low.x) * t, y: cal.low.y + (cal.high.y - cal.low.y) * t };
}

/** One white key's width as a fraction of the frame width (for sizing marks to the keys). */
export function whiteKeyWidth(cal: Calibration, frameAspect = 16 / 9): number {
  const span = keyPosition(cal.highNote) - keyPosition(cal.lowNote);
  const dx = cal.high.x - cal.low.x;
  const dy = (cal.high.y - cal.low.y) / frameAspect;
  return span > 0 ? Math.hypot(dx, dy) / span : 0.02;
}

/** Common keyboards, lowest and highest key (a 61-key board starts on C2). */
export const RANGES = [
  { label: "88 keys (A0–C8)", low: 21, high: 108 },
  { label: "76 keys (E1–G7)", low: 28, high: 103 },
  { label: "61 keys (C2–C7)", low: 36, high: 96 },
  { label: "49 keys (C2–C6)", low: 36, high: 84 },
] as const;

/** A first guess before any dragging: the keys across the middle of a level overhead shot. */
export const DEFAULT_CALIBRATION: Calibration = { low: { x: 0.06, y: 0.62 }, high: { x: 0.94, y: 0.62 }, lowNote: 36, highNote: 96 };

const KEY = "reharm.handcam";
const isPoint = (p: unknown): p is Point => !!p && typeof p === "object" && Number.isFinite((p as Point).x) && Number.isFinite((p as Point).y);

export function loadCalibration(): Calibration {
  const raw = readJson(KEY) as Partial<Calibration> | null;
  if (!raw || !isPoint(raw.low) || !isPoint(raw.high) || !Number.isInteger(raw.lowNote) || !Number.isInteger(raw.highNote)) return DEFAULT_CALIBRATION;
  if (raw.lowNote! >= raw.highNote!) return DEFAULT_CALIBRATION;
  return { low: raw.low, high: raw.high, lowNote: raw.lowNote!, highNote: raw.highNote! };
}
export const saveCalibration = (cal: Calibration) => writeJson(KEY, cal);
