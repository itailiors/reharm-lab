import { BUNDLED_TUNES, generateMoves, referenceTune } from "@reharm/theory-core";
import { describe, expect, it } from "vitest";
import { findHeroMove, HERO_PASSES, heroLabels, heroStep, linkSkipsHero } from "./heroDemo";

describe("the hero ii–V–I", () => {
  it("on the reference tune is the tritone sub in its last ii–V–I: the bass slides down by half steps", () => {
    const hero = findHeroMove(referenceTune, generateMoves(referenceTune).accepted);
    expect(hero).not.toBeNull();
    const l = heroLabels(hero!);
    // Co-op Blues bars 9–11 in F: Gm7 | C7 | F6 → Gm7 | G♭7 | F6
    expect(hero!.move.id).toBe("dominant.tritoneSub@10.1");
    expect(l.original).toBe("C7");
    expect(l.reharm).toMatch(/^Gb/);
    expect(l.bassOriginal).toEqual(["G", "C", "F"]);
    expect(l.bassReharm).toEqual(["G", "Gb", "F"]);
    // it passed the melody filter (it's in the accepted list) and was checked against a real melody
    expect(hero!.move.checks.melodyVerified).toBe(true);
  });

  it("is only ever a tritone sub resolving to the tonic, on any bundled tune that has one", () => {
    for (const tune of BUNDLED_TUNES) {
      const hero = findHeroMove(tune, generateMoves(tune).accepted);
      if (!hero) continue;
      expect(hero.move.ruleId).toBe("dominant.tritoneSub");
      expect(hero.target.root).toBe(tune.key.tonic);
    }
  });

  it("swaps views on the loop's last beat: original, reharm, original, reharm, then done", () => {
    let run = { pass: 0 };
    const seen: string[] = [HERO_PASSES[0]];
    const loop = { endBar: 11 };
    for (let round = 0; round < HERO_PASSES.length; round++) {
      for (const bar of [9, 10, 11])
        for (let beat = 1; beat <= 4; beat++) {
          const step = heroStep(run, { bar, beat }, loop, 4);
          run = step.run;
          if (step.next) seen.push(step.next);
        }
    }
    expect(seen).toEqual(["original", "reharm", "original", "reharm", "done"]);
  });

  it("is skipped by a shared link, not by the app's own address bar", () => {
    const base = { picks: [], keep: [], play: false };
    expect(linkSkipsHero(null, referenceTune.id)).toBe(false);
    expect(linkSkipsHero({ ...base, tune: referenceTune.id, level: 2 }, referenceTune.id)).toBe(false);
    expect(linkSkipsHero({ ...base, play: true }, referenceTune.id)).toBe(true);
    expect(linkSkipsHero({ ...base, move: "x@1.1" }, referenceTune.id)).toBe(true);
    expect(linkSkipsHero({ ...base, tune: "sunny-side" }, referenceTune.id)).toBe(true);
  });
});
