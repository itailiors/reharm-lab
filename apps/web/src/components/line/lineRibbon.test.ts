/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CROWDED, RIBBON, ribbonLayout, ribbonSystems, ribbonY } from "./lineRibbon";

const at = (bar: number, beat = 1) => ({ at: { bar, beat } });
/** One chord a bar for `bars` bars, with extra chords on beats 2-4 of the bars in `crowd`. */
const chart = (bars: number, crowd: Record<number, number> = {}) =>
  Array.from({ length: bars }, (_, i) => i + 1).flatMap((b) => Array.from({ length: crowd[b] ?? 1 }, (_, k) => at(b, 1 + k)));

describe("ribbonSystems: which systems trade the gutter for a ribbon", () => {
  it("matches the lead sheet's crowded size (size 16 from 4 chords a bar)", () => {
    const sheet = readFileSync(new URL("../LeadSheet.tsx", import.meta.url), "utf8");
    expect(sheet).toContain(`size={crowd >= ${CROWDED} ? 16 :`);
    expect(sheet).toContain("const crowd = chords.filter((o) => o.at.bar === c.at.bar).length;");
  });

  it("no crowded bar: no ribbon", () => {
    expect(ribbonSystems(chart(12), 4, 12)).toEqual([]);
    expect(ribbonSystems(chart(12, { 3: 3, 7: 2 }), 4, 12)).toEqual([]);
    expect(ribbonSystems(chart(12, { 3: 3 }), 2, 12)).toEqual([]);
  });

  it("one bar with 4 chords: that system only (4 bars a line)", () => {
    expect(ribbonSystems(chart(12, { 6: 4 }), 4, 12)).toEqual([{ sys: 1, from: 5, to: 8, crowded: [6] }]);
  });

  it("one bar with 4 chords: that system only (2 bars a line, the phone)", () => {
    expect(ribbonSystems(chart(12, { 6: 4 }), 2, 12)).toEqual([{ sys: 2, from: 5, to: 6, crowded: [6] }]);
  });

  it("two crowded bars in one system make one ribbon; in two systems, two", () => {
    expect(ribbonSystems(chart(12, { 5: 4, 8: 5 }), 4, 12)).toEqual([{ sys: 1, from: 5, to: 8, crowded: [5, 8] }]);
    expect(ribbonSystems(chart(12, { 5: 4, 8: 5 }), 2, 12).map((r) => r.sys)).toEqual([2, 3]);
  });

  it("ignores bars the folded sheet hides, and clamps the last system to the bars shown", () => {
    expect(ribbonSystems(chart(12, { 6: 4 }), 2, 4)).toEqual([]);
    expect(ribbonSystems(chart(10, { 9: 4 }), 4, 10)).toEqual([{ sys: 2, from: 9, to: 10, crowded: [9] }]);
  });

  it("counts from firstBar when the sheet starts later", () => {
    expect(ribbonSystems(chart(12, { 6: 4 }), 4, 12, 5)).toEqual([{ sys: 0, from: 5, to: 8, crowded: [6] }]);
  });
});

describe("ribbonLayout: room for every chord", () => {
  it("gives a crowded bar 4 slots and a one-chord bar 1, so onsets sit a slot apart", () => {
    const chords = chart(8, { 6: 4 });
    const r = ribbonLayout(chords, 5, 8, 4, 1000);
    expect(r.bars.map((b) => b.bar)).toEqual([5, 6, 7, 8]);
    const slot = r.bars[0].w;
    expect(r.bars[1].w).toBeCloseTo(4 * slot);
    expect(r.bars[2].w).toBeCloseTo(slot);
    const xs = [1, 2, 3, 4].map((beat) => r.beatX(6, beat));
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeCloseTo(slot);
    // left to right, inside the ribbon
    expect(r.beatX(5, 1)).toBeLessThan(r.beatX(6, 1));
    expect(r.beatX(8, 1)).toBeLessThan(1000);
  });

  it("a bar with chords on 1 and 3 gets 2 slots; on 1 and 2 (a tight pair) gets 4", () => {
    const r = ribbonLayout([at(1, 1), at(1, 3), at(2, 1), at(2, 2), at(3, 1)], 1, 3, 4, 900);
    const slot = r.bars[2].w;
    expect(r.bars[0].w).toBeCloseTo(2 * slot);
    expect(r.bars[1].w).toBeCloseTo(4 * slot);
  });

  it("a line coming in from before (or going on after) the ribbon pins to its edge", () => {
    const r = ribbonLayout(chart(8), 5, 8, 4, 400);
    expect(r.beatX(4, 3)).toBe(r.bars[0].x);
    const last = r.bars[r.bars.length - 1];
    expect(r.beatX(9, 1)).toBe(last.x + last.w);
  });

  it("works for a 2-bar phone ribbon and fills the width it is given", () => {
    const r = ribbonLayout(chart(6, { 6: 4 }), 5, 6, 4, 400);
    const last = r.bars[r.bars.length - 1];
    expect(r.bars[0].x).toBeGreaterThan(0);
    expect(last.x + last.w).toBeCloseTo(390);
  });
});

describe("ribbonY", () => {
  it("keeps the line inside the contour band, highest note at the top", () => {
    expect(ribbonY(70, 50, 70)).toBe(RIBBON.top);
    expect(ribbonY(50, 50, 70)).toBe(RIBBON.bottom);
    expect(ribbonY(60, 60, 60)).toBe((RIBBON.top + RIBBON.bottom) / 2);
    expect(RIBBON.top).toBeGreaterThan(RIBBON.symbolY);
  });
});
