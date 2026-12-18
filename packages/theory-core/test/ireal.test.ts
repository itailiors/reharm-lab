import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { symbol } from "../src/chords";
import { generateMoves } from "../src/engine";
import { improvMap } from "../src/improv";
import { IRealParseError, parseIRealUrl, parseQuality, scramble, splitBar, toIRealUrl, unscramble } from "../src/import/ireal";
import { buildPathway, realize } from "../src/pathway";
import { absBeat } from "../src/time";
import type { Tune } from "../src/types";
import { voiceProgression } from "../src/voicing";

// Original, made-up charts (no copyrighted songs in the test suite).
const WALTZ = "{*AT34Bb^7 |D7#5 |Eb^7 |G7#5 |C-7 |G7#5 |N1C-7 |F7 }|N2C-7 F7 |Bb^7 Z";
const SWING =
  "[T44*AC^7XyQKcl LZD-7 G7 LZC^7 A7b9 LZD-9 G13 ]<Fine>[*BF^7 Fo7 LZC^7/E A-7 LZr|XyQ LZD-7 G7sus G7 C6 Z";

const bars = (t: Tune) => Math.max(...t.harmony.map((c) => c.at.bar));
const byBar = (t: Tune) => {
  const out: Record<number, string[]> = {};
  for (const c of t.harmony) (out[c.at.bar] ??= []).push(`${symbol(c)}:${c.beats}`);
  return out;
};

describe("iReal Pro de-obfuscation", () => {
  it("scramble/unscramble round-trip for any chart text", () => {
    fc.assert(
      fc.property(fc.string({ minLength: 0, maxLength: 400 }).filter((s) => !/XyQ|LZ|Kcl/.test(s)), (s) => {
        expect(unscramble(scramble(s))).toBe(s);
      }),
    );
  });

  it("expands the XyQ / LZ / Kcl shorthands", () => {
    expect(unscramble("C^7XyQKcl LZ")).toBe("C^7   | x  |");
  });
});

describe("chord-quality parsing", () => {
  const cases: [string, string, string[], string[]][] = [
    ["^7", "maj7", [], []],
    ["^9", "maj7", ["9"], []],
    ["^7#11", "maj7", [], ["#11"]],
    ["^7#5", "maj7#5", [], []],
    ["", "maj", [], []],
    ["-", "m", [], []],
    ["-7", "m7", [], []],
    ["-9", "m7", ["9"], []],
    ["-6", "m6", [], []],
    ["-^7", "mMaj7", [], []],
    ["-7b5", "m7b5", [], []],
    ["h7", "m7b5", [], []],
    ["o7", "dim7", [], []],
    ["7", "7", [], []],
    ["9", "7", ["9"], []],
    ["13", "7", ["9", "13"], []],
    ["7b9", "7", [], ["b9"]],
    ["7#9b13", "7", [], ["#9", "b13"]],
    ["7alt", "7", [], ["b9", "#9", "b13"]],
    ["7sus", "7sus4", [], []],
    ["9sus", "7sus4", ["9"], []],
    ["sus", "7sus4", [], []],
    ["69", "6", ["9"], []],
    ["+", "aug", [], []],
    ["7#5", "7", [], ["#5"]],
  ];
  it.each(cases)("%s → %s", (q, quality, ext, alt) => {
    const p = parseQuality(q);
    expect(p.quality).toBe(quality);
    expect(p.extensions.sort()).toEqual(ext.sort());
    expect(p.alterations.sort()).toEqual(alt.sort());
    expect(p.leftover).toBe("");
  });
});

describe("iReal Pro links → Tune", () => {
  it("irealbook:// (old format) with { } repeats and N1/N2 endings", () => {
    const url = "irealbook://" + encodeURIComponent(["Waltz Test, The", "Lior Itai", "Jazz Waltz", "Bb", "n", WALTZ].join("="));
    const { songs, playlist } = parseIRealUrl(url);
    expect(playlist).toBeNull();
    const t = songs[0].tune;
    expect(t.title).toBe("The Waltz Test");
    expect(t.composer).toBe("Itai Lior");
    expect(t.meter).toEqual([3, 4]);
    expect(t.feel).toBe("waltz");
    expect(t.key).toEqual({ tonic: "Bb", mode: "major" });
    // 8 bars first time (with N1), then 6 + N2 (2 bars) = 16
    expect(bars(t)).toBe(16);
    const b = byBar(t);
    expect(b[7]).toEqual(["Cm7:3"]);
    expect(b[8]).toEqual(["F7:3"]);
    expect(b[9]).toEqual(["Bbmaj7:3"]);
    expect(b[15]).toEqual(["Cm7:2", "F7:1"]);
    expect(b[16]).toEqual(["Bbmaj7:3"]);
    expect(t.harmony[1].analysis?.roman).toBe("III7");
  });

  it("irealb:// (scrambled) with bar repeats, 2-bar repeats, slash chords, sections and directions", () => {
    const url = toIRealUrl({ title: "Swing Test", composer: "Lior Itai", style: "Medium Swing", key: "C", bpm: 180, music: SWING });
    expect(url).not.toContain("C%5E7XyQKcl"); // really scrambled
    const { songs } = parseIRealUrl(url);
    const { tune: t, warnings } = songs[0];
    expect(t.tempo).toBe(180);
    expect(t.feel).toBe("swing");
    expect(byBar(t)).toEqual({
      1: ["Cmaj7:4"],
      2: ["Cmaj7:4"],
      3: ["Dm7:2", "G7:2"],
      4: ["Cmaj7:2", "A7(b9):2"],
      5: ["Dm9:2", "G13:2"],
      6: ["Fmaj7:2", "Fdim7:2"],
      7: ["Cmaj7/E:2", "Am7:2"],
      8: ["Fmaj7:2", "Fdim7:2"],
      9: ["Cmaj7/E:2", "Am7:2"],
      10: ["Dm7:1", "G7sus4:1", "G7:1", "C6:1"],
    });
    expect(t.sections.map((s) => [s.label, s.startBar, s.bars])).toEqual([
      ["A", 1, 5],
      ["B", 6, 5],
    ]);
    expect(warnings.some((w) => /Fine/.test(w))).toBe(true);
  });

  it("splits a playlist and keeps its name", () => {
    const one = ["Song One", "Lior Itai", "", "Bossa Nova", "F", "", "1r34LbKcu7" + scramble("[T44F^7 |G7 |G-7 C7 |F^7 Z"), "", "0", "3"].join("=");
    const two = ["Song Two", "Lior Itai", "", "Ballad", "A-", "", "1r34LbKcu7" + scramble("[T44A-7 |D7 |G^7 |E7alt Z"), "", "0", "3"].join("=");
    const { playlist, songs } = parseIRealUrl("irealb://" + encodeURIComponent([one, two, "My Setlist"].join("===")));
    expect(playlist).toBe("My Setlist");
    expect(songs.map((s) => [s.tune.title, s.tune.feel, s.tune.key.mode])).toEqual([
      ["Song One", "bossa", "major"],
      ["Song Two", "ballad", "minor"],
    ]);
  });

  it("rejects things that aren't iReal links, with a helpful message", () => {
    expect(() => parseIRealUrl("https://example.com")).toThrow(IRealParseError);
    expect(() => parseIRealUrl("irealb://%E0%A4%A")).toThrow(/broken/);
  });

  it("the whole engine runs on imported charts", () => {
    for (const music of [WALTZ, SWING]) {
      const url = toIRealUrl({ title: "Engine Test", composer: "", style: "Medium Swing", key: "C", music });
      const t = parseIRealUrl(url).songs[0].tune;
      // contiguous timeline: every chord starts where the previous one ended
      const bpb = t.meter[0];
      t.harmony.forEach((c, i) => {
        if (i > 0) expect(absBeat(c.at, bpb)).toBe(absBeat(t.harmony[i - 1].at, bpb) + t.harmony[i - 1].beats);
      });
      for (let level = 0; level <= 4; level++) {
        const chords = realize(t, buildPathway(generateMoves(t).accepted, level));
        expect(improvMap(t, chords)).toHaveLength(chords.length);
        expect(voiceProgression(chords)).toHaveLength(chords.length);
      }
    }
  });
});

// Failures found by running ~1,960 public iReal playlists (jazz, pop, blues, country) through the importer.
// The charts below are made up; each one reproduces the shape that broke.
describe("iReal Pro links from the wild", () => {
  const song = (title: string, music: string, key = "C") => ["" + title, "Lior Itai", "", "Medium Swing", key, "", "1r34LbKcu7" + scramble(music), "", "0", "3"].join("=");

  it("keeps a bare apostrophe in the title (Ain't, D'Rivera), and in a single-quoted href", () => {
    const raw = "irealb://" + encodeURIComponent(song("Ain't No Test", "[T44C^7 |D-7 G7 Z")).replace(/%27/g, "'");
    expect(parseIRealUrl(raw).songs[0].tune.title).toBe("Ain't No Test");
    expect(parseIRealUrl(`<a href='${raw}'>x</a>`).songs[0].tune.title).toBe("Ain't No Test");
    const two = "irealb://" + encodeURIComponent([song("Don't One", "[T44C^7 Z"), song("Can't Two", "[T44F^7 Z"), "Set"].join("===")).replace(/%27/g, "'");
    expect(parseIRealUrl(two).songs.map((x) => x.tune.title)).toEqual(["Don't One", "Can't Two"]);
  });

  it("our own export escapes the apostrophe, so it round-trips", () => {
    const url = toIRealUrl({ title: "Ain't It", composer: "D'Lior Itai", style: "Ballad", key: "F", music: "[T44F^7 Z" });
    expect(url).not.toContain("'");
    expect(parseIRealUrl(url).songs[0].tune.title).toBe("Ain't It");
  });

  it("skips standalone alternate chords in parentheses (printed small, not played)", () => {
    const url = toIRealUrl({ title: "Alt", composer: "", style: "Ballad", key: "C", music: "[T44C^7 (D-7) (Eb-7) (E-7)|A7#9 Ab7#9(Abo) (Ao) |D-7(Db7) G7 Z" });
    const t = parseIRealUrl(url).songs[0].tune;
    expect(byBar(t)).toEqual({ 1: ["Cmaj7:4"], 2: ["A7(#9):2", "Ab7(#9):2"], 3: ["Dm7:2", "G7:2"] });
  });

  it("three endings: N1, N2 and N3 each get their own pass", () => {
    const url = toIRealUrl({ title: "Three", composer: "", style: "Medium Swing", key: "C", music: "{T44C^7 |N1D-7 }|N2E-7 }|N3F^7 Z" });
    const t = parseIRealUrl(url).songs[0].tune;
    expect(t.harmony.map((c) => symbol(c))).toEqual(["Cmaj7", "Dm7", "Cmaj7", "Em7", "Cmaj7", "Fmaj7"]);
  });

  it("a { closed by ] and a later } with endings never loops (it hung on a real pop chart)", () => {
    const music = "[T44C |x {F |x ][*AG |x |N1A- |x }N2D- |x {*BE- |x |N1F }N2G Z";
    const url = toIRealUrl({ title: "Loop", composer: "", style: "Pop", key: "C", music });
    const t = parseIRealUrl(url).songs[0].tune;
    expect(t.harmony.map((c) => symbol(c)).join(" ")).toBe("C C F F G G Am Am F F G G Dm Dm Em Em F Em Em G");
    expect(bars(t)).toBeLessThan(40);
  });

  it("a } with no { repeats from the start; a second } repeats from the first", () => {
    const url = toIRealUrl({ title: "Bare", composer: "", style: "Pop", key: "C", music: "[T44C |F }[G |A- }" });
    const t = parseIRealUrl(url).songs[0].tune;
    expect(t.harmony.map((c) => symbol(c)).join(" ")).toBe("C F C F G Am G Am");
  });

  it("5/4, empty bars, slash chords, codas and segno", () => {
    const music = "[T54*AC^7 D-7/G |   |S E-7 A7 |D-7 G7/B Q Z Y[QC^7/E   Z";
    const url = toIRealUrl({ title: "Five", composer: "", style: "Medium Swing", key: "C", music });
    const { tune: t, warnings } = parseIRealUrl(url).songs[0];
    expect(t.meter).toEqual([5, 4]);
    expect(byBar(t)).toEqual({ 1: ["Cmaj7:3", "Dm7/G:7"], 3: ["Em7:3", "A7:2"], 4: ["Dm7:3", "G7/B:2"], 5: ["Cmaj7/E:5"] });
    expect(warnings.some((w) => /segno\/coda/.test(w))).toBe(true);
  });
});

describe("splitBar", () => {
  it("always fills the bar exactly", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 6 }), fc.constantFrom(2, 3, 4, 5, 6), (n, beats) => {
        const d = splitBar(n, beats);
        expect(d).toHaveLength(n);
        expect(d.reduce((a, b) => a + b, 0)).toBeCloseTo(beats);
      }),
    );
  });
});
