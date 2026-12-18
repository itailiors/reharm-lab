import { describe, expect, it } from "vitest";
import { BUNDLED_TUNES, buildPathway, coachMoveKey, coachMoveList, generateMoves, referenceTune } from "../src";
import { MOOD_TUNES } from "../src/moodLibrary";
import { SUBSHEET_TUNES } from "../src/subsheet";

const TUNES = [...BUNDLED_TUNES, ...MOOD_TUNES, ...SUBSHEET_TUNES];
const LEVELS = [1, 2, 3, 4] as const;

describe("Coach move list", () => {
  it.each(TUNES.map((t) => [t.id, t] as const))("%s: no move listed twice at any level, and none lost", (_id, tune) => {
    const { accepted } = generateMoves(tune);
    for (const level of LEVELS) {
      const groups = coachMoveList(accepted, buildPathway(accepted, level));
      const entries = groups.flatMap((g) => g.entries);
      const keys = entries.map((e) => coachMoveKey(e.move));
      const dupes = keys.filter((k, i) => keys.indexOf(k) !== i);
      expect(dupes, `L${level}`).toEqual([]);
      // every accepted placement is behind exactly one row
      const ids = entries.flatMap((e) => e.moveIds);
      expect(new Set(ids).size, `L${level}`).toBe(ids.length);
      expect([...ids].sort(), `L${level}`).toEqual(accepted.map((m) => m.id).sort());
      for (const e of entries) {
        expect(e.moveIds[0]).toBe(e.move.id);
        expect(e.bars).toEqual([...new Set(e.bars)].sort((a, b) => a - b));
      }
    }
  });

  it("folds a substitution the form repeats into one row with both bars (the reference tune)", () => {
    const { accepted } = generateMoves(referenceTune);
    const groups = coachMoveList(accepted, buildPathway(accepted, 3));
    const merged = groups.flatMap((g) => g.entries).filter((e) => e.bars.length > 1);
    expect(merged.length).toBeGreaterThan(0);
    // the reharm's own row keeps the reharm's placement as the one it drills
    const reharm = groups.find((g) => g.title === "In your reharm")!;
    const pathIds = new Set(buildPathway(accepted, 3).map((m) => m.id));
    expect(reharm.entries.every((e) => pathIds.has(e.move.id))).toBe(true);
  });
});
