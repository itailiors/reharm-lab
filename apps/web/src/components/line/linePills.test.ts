import { describe, expect, it } from "vitest";
import { LINE_VOICES } from "@reharm/theory-core";
import { pill, VOICE_LABEL } from "./linePills";

/* The Hidden Line strip's voice pills (DESIGN.md §2 and §8: (● 3rd→7th) (○ 7th→3rd) (○ Tenor), 44 px on touch). */
describe("voice pills", () => {
  it("has a pill for every voice theory-core threads, the tenor last", () => {
    expect(LINE_VOICES.map((v) => VOICE_LABEL[v])).toEqual(["3rd → 7th", "7th → 3rd", "Tenor"]);
  });

  it("is the same pill for every voice: solid ink on, dashed off", () => {
    expect(pill(true)).toContain("border-ink bg-ink text-paper-light");
    expect(pill(false)).toContain("border-dashed border-ink-soft");
    expect(pill(true)).toContain("rounded-full");
  });

  it("grows to a 44 px touch target on a touch-first device only", () => {
    expect(pill(false, true)).toContain("min-h-11");
    expect(pill(true, true)).toContain("min-h-11");
    expect(pill(false)).not.toContain("min-h-11");
  });
});
