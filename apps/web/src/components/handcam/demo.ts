import type { Calibration } from "./keyMap";

/**
 * The built-in demo: a ii–V–I in C with the V as an upper structure (E triad over the G7 shell, so
 * G13♭9) and a tritone sub before the I. It shows events 1–6 with no keyboard and no camera.
 * Voice leading: C→B and F stays (7→3, 3→7) into G; F and B stay put while their names swap into
 * D♭ (the tritone flip); F→E and B stays into C.
 */
export const DEMO_STRIKES: readonly { notes: readonly number[]; velocity: number }[] = [
  { notes: [38, 53, 60, 64, 69], velocity: 80 }, // Dm9: D | F C E A
  { notes: [43, 53, 59, 64, 68, 71], velocity: 104 }, // G13(b9): G F B | E G# B
  { notes: [37, 53, 59, 67, 70], velocity: 92 }, // Db13(#11): Db F Cb G Bb
  { notes: [36, 52, 59, 62, 67], velocity: 76 }, // Cmaj9: C E B D G
];
/** One chord every two seconds (a bar of 4/4 at 120). */
export const DEMO_STRIKE_MS = 2000;

/** Where the drawn 61-key keyboard sits on the demo stage (the camera-less backdrop). */
export const DEMO_CALIBRATION: Calibration = { low: { x: 0.05, y: 0.64 }, high: { x: 0.95, y: 0.64 }, lowNote: 36, highNote: 96 };
