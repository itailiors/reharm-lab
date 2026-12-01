import { describe, expect, it, vi } from "vitest";

// qwerty.ts sounds its notes through the player; the label map is all this test needs
vi.mock("../../audio/player", () => ({ player: { noteOn: vi.fn(), noteOff: vi.fn() } }));

const { QWERTY_LABELS } = await import("../../midi/qwerty");
const { playItLetters, playItRange } = await import("./playItKeys");

describe("playItRange: the line's register on the play-it keys", () => {
  it("adds room either side and never starts or ends on a black key", () => {
    expect(playItRange([62, 65, 67])).toEqual({ low: 60, high: 69 }); // D F G -> C..A
    expect(playItRange([63, 66])).toEqual({ low: 60, high: 69 }); // C# lands on C, G# runs up to A
    expect(playItRange([60])).toEqual({ low: 57, high: 62 }); // A# -> A, D stays
  });
});

describe("playItLetters: the computer key on each play-it key", () => {
  const on = { enabled: true, base: 60 };

  it("none while QWERTY is off", () => {
    expect(playItLetters({ enabled: false, base: 60 }, false, 58, 72, QWERTY_LABELS)).toEqual([]);
  });

  it("none on a touch-first device, even with QWERTY on", () => {
    expect(playItLetters(on, true, 58, 72, QWERTY_LABELS)).toEqual([]);
  });

  it("writes qwerty.ts's own letters: A on the C under it, W on C#, K on the next C", () => {
    const marks = playItLetters(on, false, 58, 72, QWERTY_LABELS);
    const at = (m: number) => marks.find((k) => k.midi === m)?.label;
    expect(at(60)).toBe("A");
    expect(at(61)).toBe("W");
    expect(at(64)).toBe("D");
    expect(at(72)).toBe("K");
    expect(at(58)).toBeUndefined(); // below the layout
    expect(marks.every((k) => k.midi >= 58 && k.midi <= 72)).toBe(true);
    expect(marks).toHaveLength(13);
  });

  it("follows the octave shift: with Z (base an octave down) the top row lands on the line", () => {
    const marks = playItLetters({ enabled: true, base: 48 }, false, 58, 72, QWERTY_LABELS);
    expect(marks.map((k) => [k.midi, k.label])).toEqual([
      [58, "U"],
      [59, "J"],
      [60, "K"],
      [61, "O"],
      [62, "L"],
      [63, "P"],
      [64, ";"],
      [65, "'"],
    ]);
  });
});
