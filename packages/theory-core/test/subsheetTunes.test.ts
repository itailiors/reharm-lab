import { describe, expect, it } from "vitest";
import { BUNDLED_TUNES, SUBSHEET_TUNES, findBundledTune, generateMoves } from "../src";

describe("SUB SHEET tunes", () => {
  it("ships the 31 daily charts under their chart ids, apart from the library seed", () => {
    expect(SUBSHEET_TUNES).toHaveLength(31);
    expect(SUBSHEET_TUNES[0].id).toBe("subsheet-0001");
    expect(new Set(SUBSHEET_TUNES.map((t) => t.id)).size).toBe(31);
    expect(BUNDLED_TUNES.some((t) => t.id.startsWith("subsheet-"))).toBe(false);
    expect(findBundledTune("subsheet-0001")?.title).toBe("Porch Light");
    expect(findBundledTune("coop-blues")).toBeDefined();
    expect(findBundledTune("nope")).toBeUndefined();
  });
  it("every chart is a full 8-bar tune the engine can reharmonise", () => {
    for (const t of SUBSHEET_TUNES) {
      expect(t.harmony).toHaveLength(8);
      expect(t.melodyCoverage).toBe("full");
      expect(generateMoves(t).accepted.length, t.id).toBeGreaterThan(0);
    }
  });
});
