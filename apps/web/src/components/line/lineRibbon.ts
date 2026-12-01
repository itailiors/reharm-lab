import type { TimePos } from "@reharm/theory-core";

/*
 * The 4-bar phrase ribbon (docs/DESIGN.md §5 recommendation): where a bar holds 4 or more chords the
 * lead sheet shrinks its symbols to size 16 and the gutter gets too cramped to thread a line through,
 * so that system's line is drawn instead in a strip under the lead sheet (the Option B look, used only
 * as the fallback). Pure, so the decision and the layout are tested without a DOM.
 */

/** LeadSheet.tsx drops a bar's chord symbols to size 16 from this many chords on (the drift test checks it). */
export const CROWDED = 4;

/** A system (line of music) whose line moves from the gutter to a ribbon. */
export interface RibbonSystem {
  /** The system's index (0 = the first line of music). */
  sys: number;
  /** Its first and last bar, clamped to the bars shown. */
  from: number;
  to: number;
  /** The bars in it that hold `CROWDED` or more chords. */
  crowded: number[];
}

/**
 * Which shown systems need a ribbon: those with a bar of `CROWDED`+ chords. Chords are counted per
 * bar exactly as LeadSheet.tsx counts them for the symbol size (every chord in that bar), and only
 * bars `firstBar..lastBar` count, so a folded sheet never gets a ribbon for bars it hides.
 */
export function ribbonSystems(chords: readonly { at: TimePos }[], perSystem: 2 | 4, lastBar: number, firstBar = 1): RibbonSystem[] {
  const count = new Map<number, number>();
  for (const c of chords) count.set(c.at.bar, (count.get(c.at.bar) ?? 0) + 1);
  const out = new Map<number, RibbonSystem>();
  for (const [bar, n] of [...count].sort((a, b) => a[0] - b[0])) {
    if (n < CROWDED || bar < firstBar || bar > lastBar) continue;
    const sys = Math.floor((bar - firstBar) / perSystem);
    const from = firstBar + sys * perSystem;
    const r = out.get(sys) ?? { sys, from, to: Math.min(from + perSystem - 1, lastBar), crowded: [] };
    r.crowded.push(bar);
    out.set(sys, r);
  }
  return [...out.values()];
}

/** A bar of the ribbon: where it starts and how wide it is (in the ribbon's own units). */
export interface RibbonBar {
  bar: number;
  x: number;
  w: number;
}

export interface RibbonLayout {
  W: number;
  bars: RibbonBar[];
  /** x of a beat, like the lead sheet's `beatX` (a chord symbol sits 4 to its left, a node NODE_DX to its right). */
  beatX: (bar: number, beat: number) => number;
}

const PAD = 10;
const INSET = 10;
const MAX_SLOTS = 8;

/**
 * Lay a ribbon's bars out so no two chord onsets come closer than one slot: a bar gets as many slots
 * as its tightest gap between onsets (or to the barline) needs, e.g. 1 for one chord, 2 for chords on 1
 * and 3, 4 for four quarter-note chords. Inside a bar, beats are spaced evenly, so the ribbon still reads
 * in time, only the crowded bar is stretched.
 */
export function ribbonLayout(chords: readonly { at: TimePos }[], from: number, to: number, bpb: number, W: number): RibbonLayout {
  const slots = (bar: number) => {
    const onsets = [...new Set(chords.filter((c) => c.at.bar === bar).map((c) => c.at.beat))].sort((a, b) => a - b);
    if (!onsets.length) return 1;
    const edges = [1, ...onsets, bpb + 1];
    let gap = bpb;
    for (let i = 1; i < edges.length; i++) if (edges[i] > edges[i - 1]) gap = Math.min(gap, edges[i] - edges[i - 1]);
    return Math.min(MAX_SLOTS, Math.max(1, Math.ceil(bpb / gap)));
  };
  const list = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const total = list.reduce((s, b) => s + slots(b), 0);
  const slotW = (W - 2 * PAD) / total;
  let x = PAD;
  const bars = list.map((bar) => {
    const w = slots(bar) * slotW;
    const b = { bar, x, w };
    x += w;
    return b;
  });
  const byBar = new Map(bars.map((b) => [b.bar, b]));
  const beatX = (bar: number, beat: number) => {
    const b = byBar.get(bar) ?? (bar < from ? bars[0] : bars[bars.length - 1]);
    if (bar < from) return b.x;
    if (bar > to) return b.x + b.w;
    return b.x + INSET + ((beat - 1) / bpb) * b.w;
  };
  return { W, bars, beatX };
}

/** The ribbon's contour band: higher notes sit higher, within the line's own range (like `gutterY`). */
export const RIBBON = { H: 84, symbolY: 22, top: 42, bottom: 68 } as const;

/** The ribbon's lane band behind the line: below the repeated chord symbols, above the bar numbers (font 10 at H - 2). */
export const RIBBON_LANE = { top: 35, bottom: 73 } as const;

export function ribbonY(midi: number, lo: number, hi: number): number {
  const t = hi > lo ? (midi - lo) / (hi - lo) : 0.5;
  return RIBBON.bottom - t * (RIBBON.bottom - RIBBON.top);
}
