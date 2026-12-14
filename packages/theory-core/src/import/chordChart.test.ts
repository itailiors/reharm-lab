import { describe, expect, it } from "vitest";
import { generateMoves } from "../engine";
import { chartProblems, chartToIRealUrl, newChartUrl, toIRealChord } from "./chordChart";
import { parseIRealUrl } from "./ireal";

const read = (bars: string[], key = "C") => parseIRealUrl(chartToIRealUrl({ title: "My tune", key, bars })!).songs[0];
const chords = (bars: string[]) => read(bars).tune.harmony.map((c) => [c.at.bar, c.at.beat, c.root, c.quality]);

describe("toIRealChord", () => {
  it.each([
    ["Cmaj7", "C^7"],
    ["CΔ7", "C^7"],
    ["C^", "C^7"],
    ["Ebm7", "Eb-7"],
    ["Am7b5", "Ah7"],
    ["Aø7", "Ah7"],
    ["Bdim7", "Bo7"],
    ["G7b9", "G7b9"],
    ["Gb7(b13#9)", "Gb7b13#9"],
    ["C7sus4", "C7sus"],
    ["Cm6", "C-6"],
    ["CmMaj7", "C-^7"],
    ["D7#5", "D7#5"],
    ["F6/9", "F69"],
    ["E7/B", "E7/B"],
  ])("%s → %s", (typed, ireal) => expect(toIRealChord(typed)).toBe(ireal));

  it.each(["", "H7", "Cxyz", "7", "Cmaj7 C7"])("refuses %j", (typed) => expect(toIRealChord(typed)).toBeNull());
});

describe("chartToIRealUrl", () => {
  it("keeps bars, splits two chords, and holds through an empty or % bar", () => {
    expect(chords(["Dm7 G7", "Cmaj7", "", "%", "A7"])).toEqual([
      [1, 1, "D", "m7"],
      [1, 3, "G", "7"],
      [2, 1, "C", "maj7"],
      [5, 1, "A", "7"],
    ]);
    expect(read(["Cmaj7", "", "%", "A7"]).tune.harmony[0].beats).toBe(12);
  });

  it("imports with no warnings and the engine reharmonizes it", () => {
    const { tune, warnings } = read(["Cm7", "F7", "Bbmaj7", "Ebmaj7", "Am7b5", "D7b13", "Gm", "Gm"], "G-");
    expect(warnings).toEqual([]);
    expect(tune.key).toEqual({ tonic: "G", mode: "minor" });
    expect(generateMoves(tune).accepted.length).toBeGreaterThan(0);
  });

  it("takes N.C., refuses % beside a chord, and survives = in a title", () => {
    expect(chords(["C", "N.C.", "F"])).toEqual([
      [1, 1, "C", "maj"],
      [3, 1, "F", "maj"],
    ]);
    expect(chartProblems(["C7 %"])).toEqual([{ bar: 1, text: "%" }]);
    const url = chartToIRealUrl({ title: "A = B", key: "F", bars: ["F"] })!;
    expect(parseIRealUrl(url).songs[0].tune).toMatchObject({ title: "A - B", key: { tonic: "F" } });
  });

  it("never reuses a title's id, even for titles that have no Latin letters", () => {
    const taken = new Set<string>();
    const ids = ["Blues", "Blues", "שיר", "שלום"].map((title) => {
      const { id } = parseIRealUrl(newChartUrl({ title, key: "C", bars: ["C7"] }, taken)!).songs[0].tune;
      taken.add(id);
      return id;
    });
    expect(new Set(ids).size).toBe(4);
  });

  it("names the bar it can't read, and imports nothing until it is fixed", () => {
    expect(chartProblems(["C", "Gx7 D7"])).toEqual([{ bar: 2, text: "Gx7" }]);
    expect(chartToIRealUrl({ title: "", key: "C", bars: ["C", "Gx7"] })).toBeNull();
    expect(chartToIRealUrl({ title: "", key: "C", bars: ["", ""] })).toBeNull();
  });
});
