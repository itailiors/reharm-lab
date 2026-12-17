import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage, throwingStorage } from "../learn/testStorage";
import { forgetVersion, keepVersion, matchesVersion, MAX_VERSIONS, readVersions, versionEdit, versionFor, weekStreak, type MyVersion } from "./myVersions";

const v = (tuneId: string, savedAt: number, over: Partial<MyVersion> = {}): MyVersion => ({
  tuneId,
  title: `Tune ${tuneId}`,
  level: 2,
  picks: ["dominant.tritoneSub@10.1"],
  kept: [],
  moves: 3,
  savedAt,
  ...over,
});

beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));
afterEach(() => vi.unstubAllGlobals());

describe("my version", () => {
  it("keeps one version per tune, newest first, and replaces on keep", () => {
    keepVersion(v("a", 1));
    keepVersion(v("b", 2));
    keepVersion(v("a", 3, { level: 4 }));
    const all = readVersions();
    expect(all.map((x) => x.tuneId)).toEqual(["a", "b"]);
    expect(versionFor("a")?.level).toBe(4);
    expect(versionFor("zzz")).toBeNull();
  });

  it("keeps the mood of a Same Tune, New Mood version, and a different mood is a different version", () => {
    keepVersion(v("mood-twinkle", 1, { level: 0, picks: [], mood: "spooky" }));
    const kept = versionFor("mood-twinkle")!;
    expect(kept.mood).toBe("spooky");
    expect(matchesVersion(kept, { level: 0, picks: [], kept: [], mood: "spooky" })).toBe(true);
    expect(matchesVersion(kept, { level: 0, picks: [], kept: [], mood: "sad" })).toBe(false);
    expect(matchesVersion(kept, { level: 0, picks: [], kept: [] })).toBe(false);
    // a stored mood that isn't one is dropped, not trusted
    localStorage.setItem("reharm.versions", JSON.stringify([{ ...kept, mood: "evil" }]));
    expect(versionFor("mood-twinkle")?.mood).toBeUndefined();
  });

  it("forgets a tune's version", () => {
    keepVersion(v("a", 1));
    keepVersion(v("b", 2));
    forgetVersion("a");
    expect(readVersions().map((x) => x.tuneId)).toEqual(["b"]);
  });

  it("caps the list, dropping the oldest", () => {
    for (let i = 0; i < MAX_VERSIONS + 5; i++) keepVersion(v(`t${i}`, i));
    const all = readVersions();
    expect(all).toHaveLength(MAX_VERSIONS);
    expect(all.some((x) => x.tuneId === "t0")).toBe(false);
  });

  it("skips junk entries and junk storage", () => {
    localStorage.setItem("reharm.versions", JSON.stringify([{ tuneId: "x" }, v("ok", 1), { ...v("bad", 2), level: 9 }, "nope"]));
    expect(readVersions().map((x) => x.tuneId)).toEqual(["ok"]);
    localStorage.setItem("reharm.versions", "{not json");
    expect(readVersions()).toEqual([]);
  });

  it("blocked storage reads as no versions and never throws", () => {
    vi.stubGlobal("localStorage", throwingStorage());
    expect(() => keepVersion(v("a", 1))).not.toThrow();
    expect(readVersions()).toEqual([]);
  });

  it("matches the stand regardless of pick order, and rebuilds as a link edit", () => {
    const k = v("a", 1, { picks: ["p1", "p2"], kept: ["c1"] });
    expect(matchesVersion(k, { level: 2, picks: ["p2", "p1"], kept: ["c1"] })).toBe(true);
    expect(matchesVersion(k, { level: 3, picks: ["p1", "p2"], kept: ["c1"] })).toBe(false);
    expect(matchesVersion(k, { level: 2, picks: ["p1"], kept: ["c1"] })).toBe(false);
    expect(versionEdit(k)).toEqual({ type: "link", level: 2, picks: ["p1", "p2"], keep: ["c1"] });
  });
});

describe("the quiet streak", () => {
  const day = 24 * 60 * 60 * 1000;
  const now = new Date(2026, 11, 16, 12).getTime(); // a Wednesday
  it("counts weeks in a row with a kept version, and an open week doesn't break it", () => {
    expect(weekStreak([], now)).toBe(0);
    expect(weekStreak([v("a", now - day)], now)).toBe(1);
    expect(weekStreak([v("a", now - 7 * day), v("b", now - 14 * day)], now)).toBe(2); // nothing yet this week
    expect(weekStreak([v("a", now), v("b", now - 7 * day), v("c", now - 21 * day)], now)).toBe(2); // a gap ends it
    expect(weekStreak([v("a", now - 21 * day)], now)).toBe(0);
  });
});
