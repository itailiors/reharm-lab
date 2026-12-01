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
export const GUTTER = { top: 69, bottom: 79 } as const;

/** Radius of a line node (the dots HiddenLine and PhraseRibbon draw). */
export const NODE_R = 3.5;

/**
 * The line's own lane in each system: a faint band behind it, clear of the chord symbols' baseline
 * (y0 + 62, plus room for descenders) and of the staff's top line (y0 + 84), wide enough that every
 * node dot sits inside it. `lineGeometry.test.ts` pins the no-overlap rule.
 */
export const LANE = { top: 65, bottom: 83 } as const;

/** The lane band of a system as a rectangle in the lead sheet's coordinates. */
export function laneRect(geo: SheetGeometry, sys: number): { x: number; y: number; w: number; h: number } {
  const x = geo.sysLeft(sys) - 4;
  return { x, y: geo.sysTop(sys) + LANE.top, w: geo.sysEnd(0) - x, h: LANE.bottom - LANE.top };
}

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
  /** Top of a system, by its index (0 = the first line of music). */
  sysTop: (sys: number) => number;
  /** Where a system's first bar starts, by its index. */
  sysLeft: (sys: number) => number;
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
    sysTop: (sys) => TOP + sys * SYS_H,
    sysLeft: (sys) => LEFT + prefixW(sys),
  };
}

/** How far right of its beat a line node sits (the dots HiddenLine draws). */
export const NODE_DX = 2;

/** One node of a drawn line: where it is in time, how high it sounds, and a stable key (for seeds). */
export interface RunPoint {
  bar: number;
  beat: number;
  midi: number;
  key: string;
}

/** A stretch of line on one system (line of music), as a polyline. */
export interface LineSegment {
  sys: number;
  points: { x: number; y: number; key: string }[];
}

/**
 * A run of line nodes (in time order) as one polyline per system. Where two neighbours sit on
 * different systems, the stroke runs on to the right edge of the first system at its last height and
 * picks up at the left edge of the next one at the new note's height; a system it skips entirely
 * (a long chord) is crossed edge to edge at the earlier height. `yOf(top, midi)` places a note in a
 * system whose top is `top`. Pure, so the split is tested without a DOM.
 */
export function splitAtBreaks(geo: SheetGeometry, run: RunPoint[], yOf: (top: number, midi: number) => number): LineSegment[] {
  const out: LineSegment[] = [];
  let cur: LineSegment | null = null;
  let prev: RunPoint | null = null;
  for (const p of run) {
    const sys = geo.sys(p.bar);
    const here = { x: geo.beatX(p.bar, p.beat) + NODE_DX, y: yOf(geo.y0(p.bar), p.midi), key: p.key };
    if (cur && prev && sys !== cur.sys) {
      const last = cur.points[cur.points.length - 1];
      cur.points.push({ x: geo.sysEnd(prev.bar), y: last.y, key: `${prev.key}>` });
      out.push(cur);
      for (let k = cur.sys + 1; k < sys; k++) {
        const y = yOf(geo.sysTop(k), prev.midi);
        out.push({
          sys: k,
          points: [
            { x: geo.sysLeft(k), y, key: `${prev.key}>${k}` },
            { x: geo.sysEnd(prev.bar), y, key: `${prev.key}>${k}>` },
          ],
        });
      }
      cur = { sys, points: [{ x: geo.sysStart(p.bar), y: here.y, key: `>${p.key}` }] };
    }
    if (!cur) cur = { sys, points: [] };
    cur.points.push(here);
    prev = p;
  }
  if (cur) out.push(cur);
  return out.filter((s) => s.points.length >= 2);
}

/** A note's height in the gutter: higher notes sit higher, within the line's own range. */
export function gutterY(y0: number, midi: number, lo: number, hi: number): number {
  const t = hi > lo ? (midi - lo) / (hi - lo) : 0.5;
  return y0 + GUTTER.bottom - t * (GUTTER.bottom - GUTTER.top);
}
