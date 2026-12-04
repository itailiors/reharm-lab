import { describe, expect, it } from "vitest";
import { coopBlues, formatMelody, iGotRhythm, melodyCoverageOf, melodyFromMidi, parseDuration, parseMelody, someday, spellForKey, withMelody, type NoteEvent } from "../src";

const tune = iGotRhythm; // 4/4, chords only
const at = (bar: number, beat: number, beats: number, pitch: string): NoteEvent => ({ at: { bar, beat }, beats, pitch });

describe("parseDuration", () => {
  it("reads beats, fractions and words", () => {
    expect(parseDuration("0.5")).toBe(0.5);
    expect(parseDuration("2")).toBe(2);
    expect(parseDuration("1/2")).toBe(0.5);
    expect(parseDuration("e")).toBe(0.5);
    expect(parseDuration("q.")).toBe(1.5);
    expect(parseDuration("0")).toBeNull();
    expect(parseDuration("x")).toBeNull();
  });
});

describe("parseMelody", () => {
  it("places notes by length, and a bar that fills moves on by itself", () => {
    const { notes, errors } = parseMelody("E5:1 G5 A5 B5 | C6:4", tune);
    expect(errors).toEqual([]);
    expect(notes.map((n) => [n.at.bar, n.at.beat, n.beats, n.pitch])).toEqual([
      [1, 1, 1, "E5"],
      [1, 2, 1, "G5"],
      [1, 3, 1, "A5"],
      [1, 4, 1, "B5"],
      [2, 1, 4, "C6"],
    ]);
  });

  it("makes a length stick, takes rests, and a barline skips to the next bar", () => {
    const { notes } = parseMelody("r:0.5 E5:0.5 G5 A5 | C5:2", tune);
    expect(notes.map((n) => [n.at.bar, n.at.beat, n.beats])).toEqual([
      [1, 1.5, 0.5],
      [1, 2, 0.5],
      [1, 2.5, 0.5],
      [2, 1, 2],
    ]);
  });

  it("puts an octave-less note nearest the one before it", () => {
    const { notes } = parseMelody("A4 C E G A B C D", tune);
    expect(notes.map((n) => n.pitch)).toEqual(["A4", "C5", "E5", "G5", "A5", "B5", "C6", "D6"]);
    expect(parseMelody("C5 B A G", tune).notes.map((n) => n.pitch)).toEqual(["C5", "B4", "A4", "G4"]);
  });

  it("keeps the spelling: a flat is a flat", () => {
    expect(parseMelody("Bb4 bb4 B4 F#5 Eb", tune).notes.map((n) => n.pitch)).toEqual(["Bb4", "Bb4", "B4", "F#5", "Eb5"]);
  });

  it("lets a note run past the barline and carries on after it", () => {
    const { notes } = parseMelody("r:3 E5:2 G5:1 | A5", tune);
    expect(notes.map((n) => [n.at.bar, n.at.beat, n.pitch])).toEqual([
      [1, 4, "E5"],
      [2, 2, "G5"],
      [3, 1, "A5"],
    ]);
  });

  it("reports what it can't read with the bar, and keeps the rest", () => {
    const { notes, errors } = parseMelody("E5 | H5 G5:wat A5", tune);
    expect(notes.map((n) => n.pitch)).toEqual(["E5", "A5"]);
    expect(errors).toHaveLength(2);
    expect(errors[0]).toMatch(/Bar 2/);
  });

  it("is empty for empty text", () => {
    expect(parseMelody("  \n | ", tune)).toEqual({ notes: [], end: 0, errors: [] });
  });

  it("says where it stopped, a trailing rest included, and formats it back", () => {
    const p = parseMelody("E5:1 G5:1 r:2 r:0.5", tune);
    expect(p.end).toBe(4.5);
    const text = formatMelody({ meter: tune.meter, melody: p.notes }, { end: p.end });
    expect(text).toBe("| E5 G5 r:2.5 |");
    expect(parseMelody(text, tune).end).toBe(4.5);
  });
});

describe("spellForKey", () => {
  it("uses sharps in sharp keys and flats elsewhere", () => {
    expect(spellForKey(70, { tonic: "Bb", mode: "major" })).toBe("Bb4");
    expect(spellForKey(78, { tonic: "G", mode: "major" })).toBe("F#5");
    expect(spellForKey(61, { tonic: "C", mode: "major" })).toBe("Db4");
  });
});

describe("formatMelody", () => {
  it("round-trips a written-out head", () => {
    const text = formatMelody(coopBlues);
    const back = parseMelody(text, coopBlues);
    expect(back.errors).toEqual([]);
    expect(back.notes).toEqual(coopBlues.melody);
  });

  it("round-trips a partial melody with empty bars", () => {
    const text = formatMelody(someday);
    expect(parseMelody(text, someday).notes).toEqual([...someday.melody].sort((a, b) => a.at.bar - b.at.bar || a.at.beat - b.at.beat));
  });

  it("is empty for no melody", () => {
    expect(formatMelody(tune)).toBe("");
  });
});

describe("melodyCoverageOf / withMelody", () => {
  it("is none, anchors or full", () => {
    expect(melodyCoverageOf([], tune)).toBe("none");
    expect(melodyCoverageOf([at(1, 1, 1, "C5")], tune)).toBe("anchors");
    expect(withMelody(coopBlues, coopBlues.melody).melodyCoverage).toBe("full");
  });
  it("counts a held note in every bar it sounds in", () => {
    const bars = Math.max(...tune.harmony.map((c) => c.at.bar));
    const held = [at(1, 1, bars * tune.meter[0], "C5")];
    expect(melodyCoverageOf(held, tune)).toBe("full");
  });
});

// ── a tiny SMF writer: format 1, 480 ticks per quarter ──
const vlq = (n: number) => {
  const out = [n & 0x7f];
  while ((n >>= 7)) out.unshift((n & 0x7f) | 0x80);
  return out;
};
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
function midiFile(tracks: { name: string; notes: [beat: number, beats: number, midi: number, channel?: number][] }[]) {
  const PPQ = 480;
  const chunks = tracks.map((t) => {
    const events: [number, number[]][] = [];
    for (const [beat, beats, midi, ch = 0] of t.notes) {
      events.push([Math.round(beat * PPQ), [0x90 | ch, midi, 90]]);
      events.push([Math.round((beat + beats) * PPQ), [0x80 | ch, midi, 0]]);
    }
    events.sort((a, b) => a[0] - b[0]);
    const body: number[] = [0, 0xff, 0x03, t.name.length, ...[...t.name].map((c) => c.charCodeAt(0))];
    let last = 0;
    for (const [tick, data] of events) {
      body.push(...vlq(tick - last), ...data);
      last = tick;
    }
    body.push(0, 0xff, 0x2f, 0);
    return [...[..."MTrk"].map((c) => c.charCodeAt(0)), ...u32(body.length), ...body];
  });
  return new Uint8Array([...[..."MThd"].map((c) => c.charCodeAt(0)), ...u32(6), 0, 1, 0, tracks.length, PPQ >> 8, PPQ & 255, ...chunks.flat()]);
}

describe("melodyFromMidi", () => {
  const key = { ...tune, key: { tonic: "Bb", mode: "major" as const } };
  const head = { name: "Melody", notes: [[0, 1, 74], [1, 1, 72], [2, 0.5, 70], [2.5, 0.5, 69], [3, 1, 67], [4, 2, 70]] as [number, number, number][] };

  it("reads the top track as bar-and-beat notes, spelled for the key", () => {
    const bass = { name: "Bass", notes: [[0, 2, 46], [2, 2, 41]] as [number, number, number][] };
    const r = melodyFromMidi(midiFile([bass, head]), key);
    expect(r.track).toBe(1);
    expect(r.warnings).toEqual([]);
    expect(r.notes).toEqual([
      at(1, 1, 1, "D5"),
      at(1, 2, 1, "C5"),
      at(1, 3, 0.5, "Bb4"),
      at(1, 3.5, 0.5, "A4"),
      at(1, 4, 1, "G4"),
      at(2, 1, 2, "Bb4"),
    ]);
  });

  it("keeps the top note of a chord and cuts overlaps where the next note starts", () => {
    const r = melodyFromMidi(midiFile([{ name: "Piano", notes: [[0, 4, 60], [0, 4, 64], [1, 1, 67]] }]), key);
    expect(r.notes.map((n) => [n.at.beat, n.beats, n.pitch])).toEqual([
      [1, 1, "E4"],
      [2, 1, "G4"],
    ]);
  });

  it("shifts the bar line for a pickup, and drops what falls outside", () => {
    const r = melodyFromMidi(midiFile([{ name: "Melody", notes: [[0, 1, 67], [1, 1, 72], [2, 1, 74]] }]), key, { pickupBeats: 1 });
    expect(r.notes.map((n) => [n.at.bar, n.at.beat, n.pitch])).toEqual([
      [1, 1, "C5"],
      [1, 2, "D5"],
    ]);
    expect(r.warnings[0]).toMatch(/before bar 1/);
  });

  it("snaps to the grid", () => {
    const r = melodyFromMidi(midiFile([{ name: "Melody", notes: [[0.02, 0.97, 72], [1.03, 1.1, 74]] }]), key);
    expect(r.notes.map((n) => [n.at.beat, n.beats])).toEqual([
      [1, 1],
      [2, 1.25],
    ]);
  });

  it("explains a file that isn't MIDI or has no notes", () => {
    expect(() => melodyFromMidi(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]), key)).toThrow(/isn't a MIDI file/);
    expect(() => melodyFromMidi(midiFile([{ name: "Empty", notes: [] }]), key)).toThrow(/no notes/);
  });
});
