import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage, throwingStorage } from "../learn/testStorage";
import { forgetVersion, keepVersion, matchesVersion, MAX_VERSIONS, readVersions, versionEdit, versionFor, type MyVersion } from "./myVersions";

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
