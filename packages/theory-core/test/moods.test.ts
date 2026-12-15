import { describe, expect, it } from "vitest";
import {
  BUNDLED_TUNES,
  MOODS,
  classifyNote,
  eventSpan,
  generateMoves,
  melodyIn,
  moodVersion,
  moodsFor,
  referenceTune,
  sortedHarmony,
  symbol,
  transposeTune,
  type Tune,
} from "../src";
import { MOOD_ID_PREFIX, MOOD_TUNES, findMoodTune } from "../src/moodLibrary";
import { findBundledTune } from "../src/subsheet";

const beatsOf = (t: Tune) => t.harmony.reduce((s, c) => s + c.beats, 0);
const formBeats = (t: Tune) => t.sections[0].bars * t.meter[0];

describe("Same Tune, New Mood tunes", () => {
  it("ships the 12 video tunes by link only, apart from the library seed", () => {
    expect(MOOD_TUNES).toHaveLength(12);
    expect(new Set(MOOD_TUNES.map((t) => t.id)).size).toBe(12);
    expect(MOOD_TUNES.every((t) => t.id.startsWith(MOOD_ID_PREFIX))).toBe(true);
    expect(BUNDLED_TUNES.some((t) => t.id.startsWith(MOOD_ID_PREFIX))).toBe(false);
    expect(findBundledTune("mood-jingle-bells")?.title).toBe("Jingle Bells");
    expect(findMoodTune("mood-silent-night")?.meter).toEqual([3, 4]);
  });

  it("every tune has a full melody that fits its form, under chords that fill every bar", () => {
    for (const t of MOOD_TUNES) {
      const bpb = t.meter[0];
      expect(t.melodyCoverage, t.id).toBe("full");
      expect(t.rights?.kind, t.id).toBe("public-domain");
      expect(beatsOf(t), t.id).toBeCloseTo(formBeats(t));
      const lastEnd = Math.max(...t.melody.map((n) => eventSpan(n, bpb)[1]));
      expect(lastEnd, t.id).toBeLessThanOrEqual(formBeats(t) + 1e-6);
      expect(lastEnd, t.id).toBeGreaterThan(formBeats(t) - bpb);
    }
  });
});

describe("moodVersion", () => {
  it("offers all four moods on every video tune", () => {
    for (const t of MOOD_TUNES) expect(moodsFor(t), t.id).toEqual(MOODS.map((m) => m.id));
  });

  it("never puts an avoid note under the melody where it changed a chord", () => {
    for (const t of MOOD_TUNES) {
      for (const m of MOODS) {
        const v = moodVersion(t, m.id);
        for (const c of v.tune.harmony.filter((c) => v.changed.includes(c.id))) {
          const [s, e] = eventSpan(c, t.meter[0]);
          const notes = melodyIn(t, s, e).filter((n) => n.beats >= 0.5 || Number.isInteger(eventSpan(n, t.meter[0])[0]));
          for (const n of notes) expect(classifyNote(c, n.pitch).verdict, `${t.id} ${m.id} ${symbol(c)} under ${n.pitch}`).not.toBe("avoid");
        }
      }
    }
  });

  it("keeps the melody, form and length, and marks exactly the chords that differ", () => {
    for (const t of MOOD_TUNES) {
      for (const m of MOODS) {
        const v = moodVersion(t, m.id);
        expect(v.tune.melody).toBe(t.melody);
        expect(v.tune.id).toBe(t.id);
        expect(beatsOf(v.tune)).toBeCloseTo(beatsOf(t));
        const written = new Map(t.harmony.map((c) => [c.id, symbol(c)]));
        for (const c of v.tune.harmony) {
          const differs = written.get(c.id) !== symbol(c);
          expect(v.changed.includes(c.id), `${t.id} ${m.id} ${c.id}`).toBe(differs);
        }
        expect(new Set(v.tune.harmony.map((c) => c.id)).size).toBe(v.tune.harmony.length);
      }
    }
  });

  it("is deterministic and works the same in any key", () => {
    const jb = findMoodTune("mood-jingle-bells")!;
    expect(moodVersion(jb, "jazz")).toEqual(moodVersion(jb, "jazz"));
    const inEb = transposeTune(jb, "Eb");
    for (const m of MOODS) {
      const here = sortedHarmony(moodVersion(jb, m.id).tune).map((c) => c.quality);
      const there = sortedHarmony(moodVersion(inEb, m.id).tune).map((c) => c.quality);
      expect(there, m.id).toEqual(here);
    }
    expect(sortedHarmony(moodVersion(inEb, "sad").tune)[0].root).toBe("C"); // Eb's vi: Cm7
  });

  it("the sad version of Jingle Bells ends on the minor tonic", () => {
    const h = sortedHarmony(moodVersion(findMoodTune("mood-jingle-bells")!, "sad").tune);
    expect(symbol(h[h.length - 1])).toBe("Cm6");
  });

  it("leaves a tune with no melody, or a minor-key tune, as written", () => {
    const bare = { ...referenceTune, melody: [] };
    expect(moodVersion(bare, "sad")).toEqual({ mood: "sad", tune: bare, changed: [] });
    const minor: Tune = { ...findMoodTune("mood-twinkle")!, key: { tonic: "A", mode: "minor" } };
    expect(moodVersion(minor, "jazz").changed).toEqual([]);
  });

  it("the reharm engine still runs on every mood version", () => {
    for (const t of MOOD_TUNES) for (const m of MOODS) expect(() => generateMoves(moodVersion(t, m.id).tune)).not.toThrow();
  });
});
