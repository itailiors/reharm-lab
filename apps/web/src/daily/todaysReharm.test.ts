import { editorPathway, editPathway, generateMoves, PATHWAY_EDITOR_START, type ReharmMove, type Tune } from "@reharm/theory-core";
import { beforeAll, describe, expect, it } from "vitest";
import { readDeepLink } from "../deepLink";
import { dailyCandidates, dailyTunes, pickDaily, todaysReharm, type DailyCandidate } from "./todaysReharm";

describe("today's reharm", () => {
  let tunes: Tune[];
  let candidates: DailyCandidate[];
  const byId = (id: string) => tunes.find((t) => t.id === id)!;
  beforeAll(async () => {
    tunes = await dailyTunes();
    candidates = dailyCandidates(tunes);
  });

  it("offers moves from every tune with a full melody, and none from a chords-only tune, none above level 3", () => {
    expect(candidates.length).toBeGreaterThan(10);
    const withMelody = tunes.filter((t) => t.melodyCoverage === "full").map((t) => t.id);
    expect(withMelody.length).toBeGreaterThan(5);
    expect(tunes.some((t) => t.melodyCoverage === "none")).toBe(true); // Sunny Side, I Got Rhythm ship chords only
    expect(new Set(candidates.map((c) => c.tuneId))).toEqual(new Set(withMelody));
    expect(candidates.every((c) => c.level <= 3)).toBe(true);
  });

  it("lands on a tune with its full melody every day for a year, and the link's dial plays the move", () => {
    const accepted = new Map<string, ReharmMove[]>();
    for (let d = 0; d < 365; d++) {
      const t = todaysReharm(candidates, new Date(2026, 11, 16 + d))!;
      const tune = byId(t.tuneId);
      expect(t, `day ${d}`).not.toBeNull();
      expect(tune.melodyCoverage, `day ${d}: ${t.tuneTitle}`).toBe("full");
      expect(tune.melody.length, `day ${d}: ${t.tuneTitle}`).toBeGreaterThan(0);
      // what Study does with the link: apply it to the editor, then build the pathway it plays
      if (!accepted.has(tune.id)) accepted.set(tune.id, generateMoves(tune).accepted);
      const moves = accepted.get(tune.id)!;
      const link = readDeepLink(t.search)!;
      const state = editPathway(PATHWAY_EDITOR_START, { type: "link", level: link.level, picks: link.picks ?? [], keep: [], move: link.move }, moves);
      expect(editorPathway(state, moves).map((m) => m.id), `day ${d}: ${t.moveTitle} on ${t.tuneTitle}`).toContain(t.moveId);
    }
  });

  it("is the same move all local day, whatever the hour", () => {
    const a = todaysReharm(candidates, new Date(2026, 11, 11, 0, 1));
    const b = todaysReharm(candidates, new Date(2026, 11, 11, 23, 59));
    expect(a).not.toBeNull();
    expect(b).toEqual(a);
  });

  it("changes from one day to the next, with variety over a fortnight", () => {
    const ids = Array.from({ length: 14 }, (_, d) => todaysReharm(candidates, new Date(2026, 11, 1 + d))!);
    ids.slice(1).forEach((m, i) => expect(`${m.tuneId}/${m.moveId}`).not.toBe(`${ids[i].tuneId}/${ids[i].moveId}`));
    expect(new Set(ids.map((m) => `${m.tuneId}/${m.moveId}`)).size).toBeGreaterThan(8);
  });

  it("links into Study on that move, dial set, with a play prompt", () => {
    const t = todaysReharm(candidates, new Date(2026, 11, 11))!;
    const link = readDeepLink(t.search)!;
    expect(link).toMatchObject({ tune: t.tuneId, level: t.level, move: t.moveId, play: true });
  });

  it("returns null with nothing to pick from", () => {
    expect(pickDaily([], 5)).toBeNull();
  });
});
