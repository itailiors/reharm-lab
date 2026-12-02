import { describe, expect, it } from "vitest";
import { BUNDLED_TUNES, bundledTuneSummary, formBars, KEYS, referenceTune, splitTransposedId, transposedId, transposeTune } from "../src";

describe("transposed tune ids (base@Key)", () => {
  it("round-trips every bundled tune through every key", () => {
    for (const t of BUNDLED_TUNES)
      for (const k of KEYS) {
        const moved = transposeTune(t, k);
        expect(splitTransposedId(moved.id).baseId).toBe(t.id);
        if (moved.id !== t.id) expect(moved.id).toBe(transposedId(t.id, k));
      }
  });

  it("a bare chart id has no key", () => {
    expect(splitTransposedId("coop-blues")).toEqual({ baseId: "coop-blues" });
    expect(splitTransposedId("coop-blues@Db")).toEqual({ baseId: "coop-blues", key: "Db" });
  });
});

describe("bundledTuneSummary", () => {
  it("labels the reference tune as original and counts its form", () => {
    const s = bundledTuneSummary(referenceTune, ["Demo library"]);
    expect(s).toMatchObject({ id: referenceTune.id, source: "original", bars: formBars(referenceTune), setlists: ["Demo library"], updatedAt: 0 });
  });

  it("public-domain standards are chord changes only, and say so", () => {
    for (const t of BUNDLED_TUNES.filter((x) => x.rights?.kind === "public-domain")) {
      const s = bundledTuneSummary(t);
      expect(s.source).toBe("public domain");
      if (t.melodyCoverage === "none") expect(s.warnings).toHaveLength(1);
      expect(s.setlists).toEqual([]);
    }
  });
});
