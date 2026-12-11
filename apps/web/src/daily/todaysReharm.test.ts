import { BUNDLED_TUNES } from "@reharm/theory-core";
import { describe, expect, it } from "vitest";
import { readDeepLink } from "../deepLink";
import { dailyCandidates, pickDaily, todaysReharm } from "./todaysReharm";

describe("today's reharm", () => {
  const candidates = dailyCandidates(BUNDLED_TUNES);

  it("offers moves from every bundled tune, none above level 3", () => {
    expect(candidates.length).toBeGreaterThan(10);
    expect(new Set(candidates.map((c) => c.tuneId))).toEqual(new Set(BUNDLED_TUNES.map((t) => t.id)));
    expect(candidates.every((c) => c.level <= 3)).toBe(true);
  });

  it("is the same move all local day, whatever the hour", () => {
    const a = todaysReharm(new Date(2026, 11, 11, 0, 1));
    const b = todaysReharm(new Date(2026, 11, 11, 23, 59));
    expect(a).not.toBeNull();
    expect(b).toEqual(a);
  });

  it("changes from one day to the next, with variety over a fortnight", () => {
    const ids = Array.from({ length: 14 }, (_, d) => todaysReharm(new Date(2026, 11, 1 + d))!);
    ids.slice(1).forEach((m, i) => expect(`${m.tuneId}/${m.moveId}`).not.toBe(`${ids[i].tuneId}/${ids[i].moveId}`));
    expect(new Set(ids.map((m) => `${m.tuneId}/${m.moveId}`)).size).toBeGreaterThan(8);
  });

  it("links into Study on that move, dial set, with a play prompt", () => {
    const t = todaysReharm(new Date(2026, 11, 11))!;
    const link = readDeepLink(t.search)!;
    expect(link).toMatchObject({ tune: t.tuneId, level: t.level, move: t.moveId, play: true });
  });

  it("returns null with nothing to pick from", () => {
    expect(pickDaily([], 5)).toBeNull();
  });
});
