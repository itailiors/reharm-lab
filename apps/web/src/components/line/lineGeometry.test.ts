/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { referenceTune, someday, type Tune } from "@reharm/theory-core";
import { GUTTER, gutterY, keyAccidentals, LEFT, PAGE_W, RIGHT_PAD, sheetGeometry, SYS_H, TOP } from "./lineGeometry";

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
});
