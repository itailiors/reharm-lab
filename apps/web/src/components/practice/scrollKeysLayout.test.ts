import { describe, expect, it } from "vitest";
import { whiteCount } from "./keyboardRows";
import { keyCentre, MAX_KEY_PX, MIN_KEY_PX, phoneFocus, phoneKeyRange, phoneKeyWidth } from "./scrollKeysLayout";

describe("phoneKeyRange", () => {
  it("a shell inside one octave still gets two, C to B, the extra one above", () => {
    // B♭ shell: B♭2 D3 A♭3
    expect(phoneKeyRange([46, 50, 56])).toEqual({ low: 36, high: 59 });
  });

  it("a voicing across an octave line covers both octaves it touches", () => {
    // Dm9 drop 2 around middle C: F3 C4 E4 A4
    const r = phoneKeyRange([53, 60, 64, 69]);
    expect(r).toEqual({ low: 48, high: 71 });
    expect(whiteCount(r.low, r.high)).toBe(14);
  });

  it("a note on a C or a B is never the edge key", () => {
    // C maj7 shell from C3: C3 E3 B3
    expect(phoneKeyRange([48, 52, 59])).toEqual({ low: 36, high: 71 });
  });

  it("near the top of the piano the second octave goes below", () => {
    expect(phoneKeyRange([100, 104])).toEqual({ low: 84, high: 107 });
  });

  it("never runs off either end of the piano", () => {
    const r = phoneKeyRange([22, 26]);
    expect(r.low).toBeGreaterThanOrEqual(21);
    expect(phoneKeyRange([106, 108]).high).toBeLessThanOrEqual(108);
  });
});

describe("phoneFocus", () => {
  it("keeps the whole shape when it fits", () => {
    expect(phoneFocus(350, [48, 52, 59])).toEqual([48, 52, 59]);
    // C maj7 close over a C3 bass: C3 B3 D4 E4 G4, 12 white keys, just fits at the narrowest key
    expect(phoneFocus(350, [48, 59, 62, 64, 67])).toEqual([48, 59, 62, 64, 67]);
  });

  it("lets the bass go when a wide shape can't fit at the narrowest key", () => {
    // C maj7 drop 2 over a C3 bass: C3 G3 D4 E4 B4 spans 15 white keys
    expect(phoneFocus(350, [48, 55, 62, 64, 71])).toEqual([55, 62, 64, 71]);
  });
});

describe("keyCentre", () => {
  it("a white key's centre is half a key in; a black key sits on the line", () => {
    expect(keyCentre(48, 48)).toBe(0.5); // C
    expect(keyCentre(48, 49)).toBe(1); // C♯, between C and D
    expect(keyCentre(48, 52)).toBe(2.5); // E
  });
});

describe("phoneKeyWidth", () => {
  it("a three-note shell on a phone gets full-size keys", () => {
    expect(phoneKeyWidth(374, 5)).toBe(MAX_KEY_PX);
  });

  it("a wide voicing narrows the keys so all of it stays in view", () => {
    const w = phoneKeyWidth(374, 11);
    expect(w).toBeLessThan(MAX_KEY_PX);
    expect(w * 11).toBeLessThanOrEqual(374);
  });

  it("never gets narrower than a fingertip", () => {
    expect(phoneKeyWidth(300, 20)).toBe(MIN_KEY_PX);
  });
});
