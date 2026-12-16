import { describe, expect, it } from "vitest";
import { symbol } from "../src/chords";
import { BUNDLED_TUNES } from "../src";
import { generateMoves } from "../src/engine";
import { ChartTextError, parseTypedChart, parseTypedChord, readTypedChanges } from "../src/import/typed";
import { buildPathway } from "../src/pathway";
import type { Tune } from "../src/types";

// Original, made-up changes (no copyrighted songs in the test suite).
const SONG = "Am7 | Dm7 | G7 | Cmaj7 C7 | Fmaj7 | Bm7b5 E7(b9) | Am7 | % |";

const byBar = (t: Tune) => {
  const out: Record<number, string[]> = {};
  for (const c of t.harmony) (out[c.at.bar] ??= []).push(`${symbol(c)}:${c.beats}`);
  return out;
};
const shape = (s: string) => {
  const c = parseTypedChord(s);
  return c && `${c.root} ${c.quality} [${c.extensions.join(",")}] [${c.alterations.join(",")}]${c.bass ? ` /${c.bass}` : ""}`;
};

describe("typed chord symbols", () => {
  it("reads the spellings players write", () => {
    expect(shape("Cm7")).toBe("C m7 [] []");
    expect(shape("C-7")).toBe("C m7 [] []");
    expect(shape("Cmi7")).toBe("C m7 [] []");
    expect(shape("Cmin7")).toBe("C m7 [] []");
    expect(shape("Cmaj7")).toBe("C maj7 [] []");
    expect(shape("CM7")).toBe("C maj7 [] []");
    expect(shape("CΔ7")).toBe("C maj7 [] []");
    expect(shape("C^7")).toBe("C maj7 [] []");
    expect(shape("Cm(maj7)")).toBe("C mMaj7 [] []");
    expect(shape("Cm7b5")).toBe("C m7b5 [] []");
    expect(shape("Cø")).toBe("C m7b5 [] []");
    expect(shape("Cdim7")).toBe("C dim7 [] []");
    expect(shape("C°7")).toBe("C dim7 [] []");
    expect(shape("C7(b9,#11)")).toBe("C 7 [] [b9,#11]");
    expect(shape("C7alt")).toBe("C 7 [] [b9,#9,b13]");
    expect(shape("C13")).toBe("C 7 [9,13] []");
    expect(shape("C7sus4")).toBe("C 7sus4 [] []");
    expect(shape("C6/9")).toBe("C 6 [9] []");
    expect(shape("B♭maj7")).toBe("Bb maj7 [] []");
    expect(shape("F/A")).toBe("F maj [] [] /A");
    expect(shape("C")).toBe("C maj [] []");
    expect(shape("Cmaj")).toBe("C maj [] []");
    expect(shape("CM")).toBe("C maj [] []");
  });

  it("refuses what isn't a chord", () => {
    for (const t of ["H7", "Cxyz", "am7", "C7/9"]) expect(parseTypedChord(t)).toBeNull();
  });

  it("reads back every chord the bundled tunes print", () => {
    for (const tune of BUNDLED_TUNES)
      for (const c of tune.harmony) {
        const back = parseTypedChord(symbol(c));
        expect(back, `${tune.id} ${c.id} ${symbol(c)}`).not.toBeNull();
        expect(symbol(back!)).toBe(symbol(c));
      }
  });
});

describe("typed changes → tune", () => {
  it("bars between |, chords split the bar, % repeats it", () => {
    const { tune, warnings } = parseTypedChart({ title: "Test Song", text: SONG });
    expect(warnings).toEqual([]);
    expect(tune).toMatchObject({ id: "typed-test-song", title: "Test Song", meter: [4, 4], source: { kind: "manual" } });
    expect(tune.sections).toEqual([{ id: "A1", label: "A", startBar: 1, bars: 8 }]);
    expect(byBar(tune)).toMatchObject({ 1: ["Am7:4"], 4: ["Cmaj7:2", "C7:2"], 6: ["Bm7b5:2", "E7(b9):2"], 8: ["Am7:4"] });
  });

  it("/ holds the chord a slot longer; new lines end bars too", () => {
    const { tune } = parseTypedChart({ title: "Holds", text: "C7 / / F7\nBb7 / F7 /" });
    expect(byBar(tune)).toEqual({ 1: ["C7:3", "F7:1"], 2: ["Bb7:2", "F7:2"] });
  });

  it("an empty bar rings on, || and line-end bars don't add bars, N.C. holds", () => {
    const { tune } = parseTypedChart({ title: "Rings", text: "| C7 | | F7 ||\n| C7 N.C. |\n" });
    expect(tune.sections[0].bars).toBe(4);
    expect(byBar(tune)).toEqual({ 1: ["C7:8"], 3: ["F7:4"], 4: ["C7:4"] });
  });

  it("titles the slug can't spell still get their own id", () => {
    const a = parseTypedChart({ title: "עלי שלכת", text: "C7 |" }).tune.id;
    const b = parseTypedChart({ title: "ירח", text: "C7 |" }).tune.id;
    expect(a).toMatch(/^typed-untitled-[0-9a-z]+$/);
    expect(a).not.toBe(b);
    expect(parseTypedChart({ title: "עלי שלכת", text: "F7 |" }).tune.id).toBe(a);
  });

  it("a leading 3/4 makes it a waltz", () => {
    const { tune } = parseTypedChart({ title: "Three", text: "3/4 Fmaj7 | Gm7 C7 | Fmaj7 |" });
    expect(tune.meter).toEqual([3, 4]);
    expect(tune.feel).toBe("waltz");
    expect(byBar(tune)[2]).toEqual(["Gm7:2", "C7:1"]);
  });

  it("finds the key from the last home chord", () => {
    expect(readTypedChanges(SONG).key).toEqual({ tonic: "A", mode: "minor" });
    expect(readTypedChanges("Dm7 | G7 | Cmaj7 |").key).toEqual({ tonic: "C", mode: "major" });
    // ends on a turnaround: the latest major chord, not the vi or the ii of the ii–V
    expect(readTypedChanges("Ebmaj7 | Cm7 | Fm7 | Bb7 |").key).toEqual({ tonic: "Eb", mode: "major" });
    expect(readTypedChanges("Dm7 | G7 | Cmaj7 | Cmaj7 A7 | Dm7 G7 |").key).toEqual({ tonic: "C", mode: "major" });
    // a minor tune ending on its own turnaround
    expect(readTypedChanges("Cm6 | Dm7b5 G7 | Cm6 | Dm7b5 G7 |").key).toEqual({ tonic: "C", mode: "minor" });
  });

  it("names the bar and the text it can't read", () => {
    expect(() => parseTypedChart({ title: "Bad", text: "Cmaj7 | Dm7 Gxyz | Q7 |" })).toThrow(/bar 2: “Gxyz”, bar 3: “Q7”/);
    expect(() => parseTypedChart({ title: "", text: SONG })).toThrow(ChartTextError);
    expect(() => parseTypedChart({ title: "Empty", text: " | | " })).toThrow(/Type the chords/);
    expect(() => parseTypedChart({ title: "Hold", text: "/ C7 | F7 |" })).toThrow(/Start bar 1 with a chord/);
  });

  it("the dial finds moves on a typed tune", () => {
    const { tune } = parseTypedChart({ title: "Test Song", text: SONG });
    expect(buildPathway(generateMoves(tune).accepted, 2).length).toBeGreaterThan(0);
  });
});
