import { describe, expect, it } from "vitest";
import { CATCHABLE_RULES, RULES, summariseCatches } from "../src";

describe("summariseCatches: the Harmony Catcher's fingerprint", () => {
  it("tallies per rule × key, normalising the key's spelling", () => {
    const s = summariseCatches([
      { ruleId: "dominant.tritoneSub", keyTonic: "Bb", createdAt: 1000 },
      { ruleId: "dominant.tritoneSub", keyTonic: "A#", createdAt: 3000 },
      { ruleId: "dominant.tritoneSub", keyTonic: "F", createdAt: 2000 },
      { ruleId: "modal.backdoorTwoFive", keyTonic: "C", createdAt: 5000 },
    ]);
    expect(s.total).toBe(4);
    expect(s.cells).toEqual([
      { ruleId: "dominant.tritoneSub", keyTonic: "Bb", count: 2, lastAt: 3000 },
      { ruleId: "dominant.tritoneSub", keyTonic: "F", count: 1, lastAt: 2000 },
      { ruleId: "modal.backdoorTwoFive", keyTonic: "C", count: 1, lastAt: 5000 },
    ]);
    expect(s.rules).toEqual([
      { ruleId: "dominant.tritoneSub", total: 3, keys: 2, lastAt: 3000 },
      { ruleId: "modal.backdoorTwoFive", total: 1, keys: 1, lastAt: 5000 },
    ]);
    expect(s.neverCaught).not.toContain("dominant.tritoneSub");
    expect(s.neverCaught).toContain("functional.secondaryDominant");
  });

  it("an empty history has every catchable rule left to catch, and never one-note-on-top", () => {
    const s = summariseCatches([]);
    expect(s).toMatchObject({ cells: [], rules: [], total: 0 });
    expect(s.neverCaught).toEqual(CATCHABLE_RULES);
    expect(CATCHABLE_RULES).not.toContain("melody.oneNoteOnTop");
    expect(CATCHABLE_RULES.length).toBe(RULES.length - 1);
  });
});
