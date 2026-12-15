import { describe, expect, it } from "vitest";
import { BUNDLED_TUNES, buildPathway, formBars, generateMoves, realize, sortedHarmony } from "@reharm/theory-core";
import { clipScore, firstChangedBar } from "./clipScore";

const tune = BUNDLED_TUNES.find((t) => t.melody.length > 0)!;
const before = sortedHarmony(tune);
const after = realize(tune, buildPathway(generateMoves(tune).accepted, 3));

describe("before-and-after clip", () => {
  it("has nothing to record when the version sounds like the original", () => {
    expect(firstChangedBar(before, before)).toBeNull();
    expect(clipScore(tune, before, before, formBars(tune))).toBeNull();
  });

  it("starts a bar before the first change, plays the same bars twice and stays short", () => {
    const first = firstChangedBar(before, after)!;
    const score = clipScore(tune, before, after, formBars(tune))!;
    expect(score.fromBar).toBe(Math.max(1, first - 1));
    expect(score.toBar).toBeGreaterThan(score.fromBar);
    const [, afterAt] = score.steps;
    expect(afterAt).toBeGreaterThan(0);
    expect(afterAt).toBeLessThanOrEqual(14);
    expect(score.seconds).toBeLessThan(30);
    // both halves have the same melody notes
    const mel = (from: number, to: number) => score.events.filter((e) => e.midis.length === 1 && e.at >= from && e.at < to).map((e) => e.midis[0]);
    expect(mel(afterAt, Infinity)).toEqual(mel(0, afterAt));
    expect(score.events.every((e) => e.seconds > 0 && e.midis.every((m) => m >= 21 && m <= 108))).toBe(true);
  });

  it("is deterministic", () => {
    expect(clipScore(tune, before, after, formBars(tune))).toEqual(clipScore(tune, before, after, formBars(tune)));
  });
});
