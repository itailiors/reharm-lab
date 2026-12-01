import { chroma, parseNote, transpose, type Tune } from "@reharm/theory-core";

/*
 * Where things sit on the lead sheet, so the Hidden Line overlay lands on LeadSheet.tsx's own
 * coordinates without touching that file (DESIGN.md §1: zero edits to LeadSheet.tsx). The numbers
 * and formulas are copied from LeadSheet.tsx; `lineGeometry.test.ts` reads that file and fails if
 * they drift apart.
 */
export const PAGE_W = { 4: 1000, 2: 600 } as const;
export const SYS_H = 172;
export const LEFT = 12;
export const RIGHT_PAD = 14;
export const TOP = 20;

/** The gutter between the chord symbols (baseline y0 + 62) and the staff (top line y0 + 84). */
export const GUTTER = { top: 69, bottom: 80 } as const;

/** Accidentals in the tune's key signature (LeadSheet.tsx `keySignature`, count only). */
export function keyAccidentals(tune: Tune): number {
  const major = tune.key.mode === "major" ? tune.key.tonic : transpose(tune.key.tonic, "b3");
  const s = parseNote(major);
  const fifths = (((chroma(major) * 7) % 12) + 12) % 12;
  let n = fifths > 6 ? fifths - 12 : fifths;
  if (n === 6 && s.alter < 0) n = -6;
  if (n === -6 && s.alter > 0) n = 6;
  return Math.abs(n);
}

export interface SheetGeometry {
  W: number;
  H: number;
  /** x of a beat, as LeadSheet.tsx places chord symbols (`beatX`). */
  beatX: (bar: number, beat: number) => number;
  /** Top of the bar's system. */
  y0: (bar: number) => number;
  /** Which system (line of music) the bar is on. */
  sys: (bar: number) => number;
  /** The right end of the bar's system (for a line that carries over to the next one). */
  sysEnd: (bar: number) => number;
  /** Where the first bar of a system starts. */
  sysStart: (bar: number) => number;
}

export function sheetGeometry(tune: Tune, perSystem: 2 | 4, lastBar: number, firstBar = 1): SheetGeometry {
  const W = PAGE_W[perSystem];
  const bpb = tune.meter[0];
  const count = lastBar - firstBar + 1;
  const systems = Math.ceil(count / perSystem);
  const H = systems * SYS_H + TOP + 2;
  const ks = keyAccidentals(tune);
  const prefixW = (sys: number) => 46 + ks * 11 + (sys === 0 ? 34 : 6);
  const geo = (bar: number) => {
    const idx = bar - firstBar;
    const sys = Math.floor(idx / perSystem);
    const col = idx % perSystem;
    const pre = prefixW(sys);
    const w = (W - LEFT - RIGHT_PAD - pre) / perSystem;
    return { sys, x: LEFT + pre + col * w, w, y0: TOP + sys * SYS_H, pre };
  };
  const beatX = (bar: number, beat: number) => {
    const g = geo(bar);
    return g.x + 12 + ((beat - 1) / bpb) * (g.w - 22);
  };
  return {
    W,
    H,
    beatX,
    y0: (bar) => geo(bar).y0,
    sys: (bar) => geo(bar).sys,
    sysEnd: () => W - RIGHT_PAD,
    sysStart: (bar) => LEFT + geo(bar).pre,
  };
}

/** A note's height in the gutter: higher notes sit higher, within the line's own range. */
export function gutterY(y0: number, midi: number, lo: number, hi: number): number {
  const t = hi > lo ? (midi - lo) / (hi - lo) : 0.5;
  return y0 + GUTTER.bottom - t * (GUTTER.bottom - GUTTER.top);
}
