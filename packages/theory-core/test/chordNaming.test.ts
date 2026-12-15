import { describe, expect, it } from "vitest";
import { nameChord } from "../src";

/* The live chord symbol over a pianist's hands: what the held MIDI notes spell, with no tune to lean on. */
describe("nameChord", () => {
  it("names a ii–V–I as a jazz pianist voices it", () => {
    expect(nameChord([50, 53, 57, 60])?.symbol).toBe("Dm7"); // D F A C
    expect(nameChord([43, 53, 59])?.symbol).toBe("G7"); // G–F–B shell
    expect(nameChord([48, 52, 59, 62])?.symbol).toBe("Cmaj9"); // C E B D
  });

  it("reads an E triad over a G7 shell as G13(b9) and labels each tension", () => {
    const g = nameChord([43, 53, 59, 64, 68, 71]); // G F B | E G# B
    expect(g?.symbol).toBe("G13(b9)");
    expect(g?.degrees[4]).toBe("13"); // E
    expect(g?.degrees[8]).toBe("b9"); // G#/Ab
    expect(g?.degrees[11]).toBe("3"); // B
  });

  it("trusts the bass: C E G A is C6, A C E G is Am7", () => {
    expect(nameChord([48, 52, 55, 57])?.symbol).toBe("C6");
    expect(nameChord([45, 48, 52, 55])?.symbol).toBe("Am7");
  });

  it("is the same chord in any octave or doubling", () => {
    expect(nameChord([31, 43, 53, 59, 65])?.symbol).toBe("G7");
  });

  it("names nothing from fewer than three pitch classes", () => {
    expect(nameChord([60, 64])).toBeNull();
    expect(nameChord([48, 60, 72])).toBeNull();
  });
});
