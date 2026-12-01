/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { referenceTune, someday, type Tune } from "@reharm/theory-core";
import { GUTTER, gutterY, keyAccidentals, LANE, laneRect, LEFT, NODE_DX, NODE_R, PAGE_W, RIGHT_PAD, sheetGeometry, splitAtBreaks, SYS_H, TOP, type RunPoint } from "./lineGeometry";
import { RIBBON, RIBBON_LANE, ribbonLayout, ribbonY } from "./lineRibbon";

/*
 * The overlay copies LeadSheet.tsx's layout instead of editing it (DESIGN.md §1). This guard
 * reads LeadSheet.tsx and fails the moment the two drift, so the line can't slide off the chords.
 */
const sheet = readFileSync(new URL("../LeadSheet.tsx", import.meta.url), "utf8");
const num = (name: string) => Number(new RegExp(`const ${name} = (\\d+);`).exec(sheet)?.[1]);

describe("the overlay's geometry matches LeadSheet.tsx", () => {
  it("has the same constants", () => {
    expect(sheet).toContain(`const PAGE_W = { 4: ${PAGE_W[4]}, 2: ${PAGE_W[2]} } as const;`);
    expect(num("SYS_H")).toBe(SYS_H);
    expect(num("LEFT")).toBe(LEFT);
    expect(num("RIGHT_PAD")).toBe(RIGHT_PAD);
    expect(num("TOP")).toBe(TOP);
  });

  it("has the same formulas (system prefix, bar width, beat x, key signature)", () => {
    for (const f of [
      "const prefixW = (sys: number) => 46 + ks.count * 11 + (sys === 0 ? 34 : 6);",
      "const w = (W - LEFT - RIGHT_PAD - pre) / PER_SYS;",
      "const y0 = TOP + sys * SYS_H;",
      "return g.x + 12 + ((beat - 1) / bpb) * (g.w - 22);",
      "const H = systems * SYS_H + TOP + 2;",
      'const major = tune.key.mode === "major" ? tune.key.tonic : transpose(tune.key.tonic, "b3");',
      "const fifths = (((chroma(major) * 7) % 12) + 12) % 12;",
      "return { count: Math.abs(n), flats: n < 0 };",
    ])
      expect(sheet, f).toContain(f);
  });

  it("keeps the line in the gutter between the chord symbols and the staff", () => {
    // ChordText baseline at y0 + 62, the staff's top line at y0 + 84
    expect(sheet).toContain("y={g.y0 + 62}");
    expect(sheet).toContain("staffTop: y0 + 84");
    expect(GUTTER.top).toBeGreaterThan(62);
    expect(GUTTER.bottom).toBeLessThan(84);
    expect(gutterY(0, 60, 50, 70)).toBeGreaterThanOrEqual(GUTTER.top);
    expect(gutterY(0, 70, 50, 70)).toBe(GUTTER.top);
    expect(gutterY(0, 50, 50, 70)).toBe(GUTTER.bottom);
  });
});

describe("the line's own lane: separate from the chord symbols and the staff", () => {
  const CHORD_BASELINE = 62;
  const DESCENDER = 2; // room under a size-25 chord symbol's baseline
  const STAFF_TOP = 84;

  it("the lane sits between the chord symbols and the staff, with a gap to each", () => {
    expect(sheet).toContain("y={g.y0 + 62}");
    expect(sheet).toContain("staffTop: y0 + 84");
    expect(LANE.top).toBeGreaterThan(CHORD_BASELINE + DESCENDER);
    expect(LANE.bottom).toBeLessThan(STAFF_TOP);
  });

  it("every node dot fits inside the lane, at the line's highest and lowest note", () => {
    for (const midi of [50, 55, 60, 65, 70]) {
      const y = gutterY(0, midi, 50, 70);
      expect(y - NODE_R, `midi ${midi}`).toBeGreaterThanOrEqual(LANE.top);
      expect(y + NODE_R, `midi ${midi}`).toBeLessThanOrEqual(LANE.bottom);
    }
    // a one-note line sits mid-lane
    const mid = gutterY(0, 60, 60, 60);
    expect(mid - NODE_R).toBeGreaterThanOrEqual(LANE.top);
    expect(mid + NODE_R).toBeLessThanOrEqual(LANE.bottom);
  });

  it("the lane band starts right of the bar number and ends at the system's right edge, on every system (desktop and phone)", () => {
    // LeadSheet prints the system's first bar number at x = LEFT, font 12 (two digits fit in 20)
    expect(sheet).toContain('<text x={LEFT} y={g.staffTop - 8} className="fill-ink-faint font-hand" fontSize={12}>');
    for (const per of [4, 2] as const) {
      const g = sheetGeometry(referenceTune, per, 12);
      const systems = Math.ceil(12 / per);
      for (let k = 0; k < systems; k++) {
        const r = laneRect(g, k);
        expect(r.x).toBeGreaterThan(LEFT + 20);
        expect(r.x + r.w).toBe(g.sysEnd(1));
        expect(r.y).toBe(g.sysTop(k) + LANE.top);
        expect(r.h).toBe(LANE.bottom - LANE.top);
        // the first node of the system is inside the band
        expect(g.sysLeft(k) + NODE_DX).toBeGreaterThan(r.x);
      }
    }
  });
});

describe("the phrase ribbon's lane (the crowded-bar case)", () => {
  it("sits under the repeated chord symbols and over the bar numbers, and holds every node dot", () => {
    const SYMBOL_DESCENDER = 6; // size-17 symbols at symbolY
    const BAR_NUMBER_CAP = 8; // font-10 bar numbers at H - 2
    expect(RIBBON_LANE.top).toBeGreaterThan(RIBBON.symbolY + SYMBOL_DESCENDER);
    expect(RIBBON_LANE.bottom).toBeLessThan(RIBBON.H - 2 - BAR_NUMBER_CAP);
    for (const midi of [50, 60, 70]) {
      const y = ribbonY(midi, 50, 70);
      expect(y - NODE_R).toBeGreaterThanOrEqual(RIBBON_LANE.top);
      expect(y + NODE_R).toBeLessThanOrEqual(RIBBON_LANE.bottom);
    }
  });

  it("the ribbon spaces a crowded bar's 4 chords at least a phone-readable gap apart (400 units wide)", () => {
    const chords = [1, 2, 3, 4].map((beat) => ({ at: { bar: 3, beat } })).concat([{ at: { bar: 4, beat: 1 } }]);
    const lay = ribbonLayout(chords, 3, 4, 4, 400);
    const xs = [1, 2, 3, 4].map((b) => lay.beatX(3, b));
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(50);
  });
});

describe("sheetGeometry", () => {
  const minor: Tune = { ...referenceTune, key: { tonic: "C", mode: "minor" } };

  it("counts key signatures like the lead sheet (F major 1, C minor 3, Someday's key)", () => {
    expect(keyAccidentals(referenceTune)).toBe(1);
    expect(keyAccidentals(minor)).toBe(3);
    expect(keyAccidentals(someday)).toBeGreaterThanOrEqual(0);
  });

  it("4 bars a line on a desktop, 2 on a phone; bars 5 and 3 start the second line", () => {
    const desk = sheetGeometry(referenceTune, 4, 12);
    const phone = sheetGeometry(referenceTune, 2, 4);
    expect(desk.W).toBe(1000);
    expect(desk.H).toBe(3 * SYS_H + TOP + 2);
    expect(phone.W).toBe(600);
    expect(phone.H).toBe(2 * SYS_H + TOP + 2);
    expect(desk.sys(4)).toBe(0);
    expect(desk.sys(5)).toBe(1);
    expect(phone.sys(3)).toBe(1);
    expect(desk.y0(5)).toBe(TOP + SYS_H);
  });

  it("places beats left to right inside a bar, and the next bar after it", () => {
    const g = sheetGeometry(referenceTune, 4, 12);
    expect(g.beatX(1, 3)).toBeGreaterThan(g.beatX(1, 1));
    expect(g.beatX(2, 1)).toBeGreaterThan(g.beatX(1, 4));
    expect(g.beatX(1, 1)).toBeGreaterThan(g.sysStart(1));
    expect(g.beatX(4, 4)).toBeLessThan(g.sysEnd(4));
    // the first line leaves room for the time signature
    expect(g.sysStart(1)).toBeGreaterThan(g.sysStart(5));
  });

  it("finds a system's top and left edge by its index, as by any of its bars", () => {
    const g = sheetGeometry(referenceTune, 4, 12);
    expect(g.sysTop(1)).toBe(g.y0(5));
    expect(g.sysLeft(0)).toBe(g.sysStart(1));
    expect(g.sysLeft(2)).toBe(g.sysStart(9));
  });
});

describe("splitAtBreaks: the L0 ghost (and the line) carried across a line break", () => {
  const yOf = (top: number, midi: number) => top + 80 - midi / 10;
  const node = (bar: number, midi = 60, beat = 1): RunPoint => ({ bar, beat, midi, key: `c${bar}.${beat}` });
  const run = (...bars: number[]) => bars.map((b) => node(b, 58 + b));

  it("a run inside one system is one polyline through its nodes", () => {
    const g = sheetGeometry(referenceTune, 4, 12);
    const parts = splitAtBreaks(g, run(1, 2, 3), yOf);
    expect(parts).toHaveLength(1);
    expect(parts[0].sys).toBe(0);
    expect(parts[0].points.map((p) => p.x)).toEqual([1, 2, 3].map((b) => g.beatX(b, 1) + NODE_DX));
    expect(parts[0].points.map((p) => p.y)).toEqual([1, 2, 3].map((b) => yOf(g.y0(b), 58 + b)));
  });

  it("4 bars a line: a run over bars 4-5 is 2 segments, ending at the right edge and resuming at the left", () => {
    const g = sheetGeometry(referenceTune, 4, 12);
    const parts = splitAtBreaks(g, run(4, 5), yOf);
    expect(parts.map((p) => p.sys)).toEqual([0, 1]);
    const [a, b] = parts;
    expect(a.points).toHaveLength(2);
    expect(a.points[1]).toMatchObject({ x: g.sysEnd(4), y: a.points[0].y });
    expect(b.points).toHaveLength(2);
    expect(b.points[0]).toMatchObject({ x: g.sysStart(5), y: yOf(g.y0(5), 63) });
    expect(b.points[1].x).toBe(g.beatX(5, 1) + NODE_DX);
  });

  it("2 bars a line (phone): a run over bars 2-5 is 3 segments, the middle one edge to edge through bars 3 and 4", () => {
    const g = sheetGeometry(referenceTune, 2, 12);
    const parts = splitAtBreaks(g, run(2, 3, 4, 5), yOf);
    expect(parts.map((p) => p.sys)).toEqual([0, 1, 2]);
    expect(parts.map((p) => p.points.length)).toEqual([2, 4, 2]);
    const mid = parts[1].points;
    expect(mid[0].x).toBe(g.sysStart(3));
    expect(mid[mid.length - 1].x).toBe(g.sysEnd(4));
    expect(parts[2].points[0].x).toBe(g.sysStart(5));
    // every point stays inside its own system's band
    for (const p of parts) for (const q of p.points) expect(q.y).toBeGreaterThan(g.sysTop(p.sys));
  });

  it("a long note that skips a whole system crosses it edge to edge at its own height", () => {
    const g = sheetGeometry(referenceTune, 2, 12);
    const parts = splitAtBreaks(g, [node(2, 60), node(5, 64)], yOf);
    expect(parts.map((p) => p.sys)).toEqual([0, 1, 2]);
    expect(parts[1].points.map((p) => p.x)).toEqual([g.sysLeft(1), g.sysEnd(3)]);
    expect(parts[1].points.map((p) => p.y)).toEqual([yOf(g.sysTop(1), 60), yOf(g.sysTop(1), 60)]);
  });

  it("gives seeds a stable key per piece, and draws nothing for a single node or an empty run", () => {
    const g = sheetGeometry(referenceTune, 4, 12);
    const keys = splitAtBreaks(g, run(4, 5), yOf).flatMap((p) => p.points.map((q) => q.key));
    expect(keys).toEqual(["c4.1", "c4.1>", ">c5.1", "c5.1"]);
    expect(splitAtBreaks(g, [node(3)], yOf)).toEqual([]);
    expect(splitAtBreaks(g, [], yOf)).toEqual([]);
  });

  it("splits a beat-3 chord the same way (the x comes from its beat)", () => {
    const g = sheetGeometry(referenceTune, 4, 12);
    const parts = splitAtBreaks(g, [node(4, 60, 3), node(5, 61, 1)], yOf);
    expect(parts[0].points[0].x).toBe(g.beatX(4, 3) + NODE_DX);
    expect(parts).toHaveLength(2);
  });
});
