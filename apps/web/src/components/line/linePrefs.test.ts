import { describe, expect, it } from "vitest";
import { ink } from "../../design/tokens";
import { DEFAULT_PREFS, PREF_KEYS, readPrefs, writePref, type PrefStore } from "./linePrefs";
import { GHOST_STROKE, LANE_FILL, LINE_INK, NOW_STROKE, PLAY_STROKE, SHEET_INKS, STAFF_STROKE } from "./lineStyle";

describe("linePrefs: the line starts hidden and every storage failure keeps the defaults", () => {
  it("defaults: hidden, tour not taken, hint not seen", () => {
    expect(DEFAULT_PREFS).toEqual({ shown: false, tourDone: false, hintSeen: false });
    expect(readPrefs(() => undefined)).toEqual(DEFAULT_PREFS);
  });

  it("round-trips through a store, under reharm.line.* keys", () => {
    const m = new Map<string, string>();
    const store: PrefStore = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
    writePref("shown", true, () => store);
    expect(readPrefs(() => store).shown).toBe(true);
    writePref("shown", false, () => store);
    expect(readPrefs(() => store).shown).toBe(false);
    for (const k of Object.values(PREF_KEYS)) expect(k).toMatch(/^reharm\.line\./);
  });

  it("a throwing store (private mode, blocked site data) reads as hidden and ignores writes", () => {
    const boom: PrefStore = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(readPrefs(() => boom)).toEqual(DEFAULT_PREFS);
    expect(() => writePref("shown", true, () => boom)).not.toThrow();
    // and a getter that itself throws
    expect(
      readPrefs(() => {
        throw new Error("no storage");
      }),
    ).toEqual(DEFAULT_PREFS);
  });

  it("only '1' means on (a stray value stays hidden)", () => {
    const store: PrefStore = { getItem: () => "true", setItem: () => {} };
    expect(readPrefs(() => store).shown).toBe(false);
  });
});

describe("lineStyle: the line reads apart from the lead sheet", () => {
  it("is not in the chord symbols' or the move labels' colour", () => {
    expect(LINE_INK).not.toBe(SHEET_INKS.chords);
    expect(LINE_INK).not.toBe(SHEET_INKS.moves);
    expect(NOW_STROKE.stroke).toBe(LINE_INK);
  });

  it("is heavier than the staff and the ghost, and the ghost and play trace are dashed", () => {
    expect(NOW_STROKE.strokeWidth).toBeGreaterThan(STAFF_STROKE);
    expect(NOW_STROKE.strokeWidth).toBeGreaterThan(GHOST_STROKE.strokeWidth);
    expect(GHOST_STROKE.strokeLineDash.length).toBe(2);
    expect(PLAY_STROKE.strokeLineDash.length).toBe(2);
    expect(GHOST_STROKE.stroke).toBe(ink.faint);
  });

  it("uses theme tokens only (CSS variables, no new colours)", () => {
    for (const c of [LINE_INK, LANE_FILL, NOW_STROKE.stroke, PLAY_STROKE.stroke, GHOST_STROKE.stroke]) {
      expect(c).toMatch(/var\(--color-/);
      expect(c).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    }
  });
});
