import type { ReharmMove } from "@reharm/theory-core";
import { describe, expect, it } from "vitest";
import { coachTargetForMove } from "./useCoachRouting";

const accepted = [{ id: "dominant.tritoneSub@2.1", ruleId: "dominant.tritoneSub" }] as unknown as ReharmMove[];

describe("coachTargetForMove (the move card's hand-off to the Coach)", () => {
  it("Drill the voicing drills the move on this tune", () => {
    expect(coachTargetForMove(accepted, "dominant.tritoneSub@2.1")).toEqual({
      moveId: "dominant.tritoneSub@2.1",
      ruleId: "dominant.tritoneSub",
      scope: "tune",
    });
  });

  it("Drill it in 12 keys opens the same rule as a concept drill", () => {
    expect(coachTargetForMove(accepted, "dominant.tritoneSub@2.1", "concept")).toEqual({
      moveId: "dominant.tritoneSub@2.1",
      ruleId: "dominant.tritoneSub",
      scope: "concept",
    });
  });

  it("an unknown move falls back to a concept target with no rule", () => {
    expect(coachTargetForMove(accepted, null)).toEqual({ moveId: null, ruleId: null, scope: "concept" });
  });
});
