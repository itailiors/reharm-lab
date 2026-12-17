import { describe, expect, it } from "vitest";
import { BUNDLED_TUNES, buildPathway, generateMoves, realize, sortedHarmony, symbol } from "@reharm/theory-core";
import { moveRows, replacedOriginals } from "./printRows";

const tune = BUNDLED_TUNES.find((t) => t.melody.length > 0)!;
const bpb = tune.meter[0];
const original = sortedHarmony(tune);
const moves = buildPathway(generateMoves(tune).accepted, 3);
const realized = realize(tune, moves);
const at = (c: { at: { bar: number; beat: number } }) => `${c.at.bar}:${c.at.beat}`;

describe("printed lead sheet", () => {
  it("writes small only the original chords a move changed", () => {
    expect(moves.length).toBeGreaterThan(0);
    const was = replacedOriginals(original, realized, moves, bpb);
    expect(was.length).toBeGreaterThan(0);
    for (const c of was) {
      // never a chord the reharm still plays at the same spot
      expect(realized.some((r) => at(r) === at(c) && symbol(r) === symbol(c))).toBe(false);
    }
    // the chords outside every move are printed once, in the reharm
    const outside = original.filter((c) => !moves.some((m) => {
      const b = (c.at.bar - 1) * bpb + c.at.beat - 1;
      return b >= m.spanBeats.start && b < m.spanBeats.end;
    }));
    expect(was.some((c) => outside.includes(c))).toBe(false);
  });

  it("has nothing to write small when nothing was reharmonized", () => {
    expect(replacedOriginals(original, original, [], bpb)).toEqual([]);
    expect(moveRows(original, original, [], bpb)).toEqual([]);
  });

  it("lists each move once, in tune order, with what it was and what it is now", () => {
    const rows = moveRows(original, realized, moves, bpb);
    expect(rows.map((r) => r.id).sort()).toEqual(moves.map((m) => m.id).sort());
    const firstBars = rows.map((r) => Number(/\d+/.exec(r.bars)![0]));
    expect(firstBars).toEqual([...firstBars].sort((a, b) => a - b));
    for (const r of rows) {
      expect(r.bars).toMatch(/^Bars? \d+(–\d+)?$/);
      expect(r.now).not.toBe("");
      expect(r.summary.length).toBeGreaterThan(0);
    }
    expect(rows.some((r) => r.now !== r.was)).toBe(true);
  });
});
