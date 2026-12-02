import { describe, expect, it } from "vitest";
import { symbol } from "../src/chords";
import { generateMoves, generateMovesTraced } from "../src/engine";
import { coopBlues } from "../src/fixtures/coopBlues";
import { someday } from "../src/fixtures/someday";
import { BUNDLED_TUNES } from "../src/index";
import { prettySymbol } from "../src/pitch";
import type { Proposal, Rule } from "../src/ruleKit";
import { RULES } from "../src/ruleset";
import { firstInversionTonic, gospelWalkUp, RESEARCH_RULES, sixDiminished, susDominant, susTwoFive } from "../src/rulesResearch";
import { KEYS, transposeTune } from "../src/transpose";
import type { ChordEvent, HarmonicFunction, NoteEvent, Quality, Tune } from "../src/types";

/*
 * The research pack: each rule's shape, each melody breaker the report names (as a rejection
 * with a reason), and the evidence gate (an unverified source never proposes below L3).
 */

type Opt = { alterations?: string[]; func?: HarmonicFunction; roman?: string; bass?: string };
const chord = (bar: number, beat: number, beats: number, root: string, quality: Quality, o: Opt = {}): ChordEvent => ({
  id: `c${bar}.${beat}`,
  at: { bar, beat },
  beats,
  root,
  quality,
  extensions: [],
  alterations: o.alterations ?? [],
  ...(o.bass ? { bass: o.bass } : {}),
  analysis: { roman: o.roman ?? "?", func: o.func ?? "T" },
});
const note = (bar: number, beat: number, beats: number, pitch: string): NoteEvent => ({ at: { bar, beat }, beats, pitch });

const tuneOf = (harmony: ChordEvent[], melody: NoteEvent[] = [], mode: "major" | "minor" = "major"): Tune => ({
  ...coopBlues,
  key: { tonic: "C", mode },
  meter: [4, 4],
  harmony,
  melody,
  melodyCoverage: melody.length ? "full" : "none",
  sections: [{ id: "A", label: "A", startBar: 1, bars: Math.max(...harmony.map((c) => c.at.bar + Math.ceil(c.beats / 4) - 1)) }],
});

const only = (rule: Rule, tune: Tune) => generateMovesTraced(tune, [rule]);
const names = (cs: ChordEvent[]) => cs.map((c) => prettySymbol(symbol(c)));

describe("engine: a rule's melody gates (E1)", () => {
  const stub = (gate: Proposal["melodyGates"]): Rule => ({
    id: "test.gated",
    name: "Gated",
    propose: ({ chord: c }) => ({
      title: "Gated",
      level: 1,
      category: "functional",
      styleTags: [],
      chords: [{ root: c.root, quality: c.quality, extensions: [], alterations: [], beats: c.beats }],
      melodyGates: gate,
      facts: {},
      text: { summary: "s", theory: "t", recreateRule: "r" },
    }),
  });
  const tune = (pitch: string) => tuneOf([chord(1, 1, 4, "C", "maj7")], [note(1, 1, 4, pitch)]);

  it("an `avoid` hit rejects the move with the rule's reason, through the trace", () => {
    // F♯ over Cmaj7 is a plain ♯11 tension: only the gate can reject it
    expect(generateMoves(tune("F#4"), [stub(undefined)]).accepted).toHaveLength(1);
    const r = generateMovesTraced(tune("F#4"), [stub([{ chord: 0, root: "C", avoid: [6], reason: "is not welcome" }])]);
    expect(r.accepted).toHaveLength(0);
    expect(r.rejected[0].reasons[0]).toMatch(/F♯ is not welcome/);
    expect(r.attempts[0].outcome).toBe("rejected");
  });

  it("an `only` list rejects every note outside it; a note inside passes", () => {
    const gate = [{ chord: 0, root: "C", only: [0, 7], reason: "is outside" }];
    expect(generateMoves(tune("E4"), [stub(gate)]).accepted).toHaveLength(0);
    expect(generateMoves(tune("G4"), [stub(gate)]).accepted).toHaveLength(1);
  });

  it("a gate aimed at another chord of the move leaves this one alone", () => {
    expect(generateMoves(tune("F#4"), [stub([{ chord: 1, root: "C", avoid: [6], reason: "x" }])]).accepted).toHaveLength(1);
  });
});

describe("gospel.susDominant", () => {
  const vi = (melody: NoteEvent[] = []) => tuneOf([chord(1, 1, 4, "G", "7", { func: "D", roman: "V7" }), chord(2, 1, 4, "C", "maj7", { roman: "Imaj7" })], melody);

  it("V7 → I becomes the V9sus4, shown IV/V, over the whole span, at L1", () => {
    const { accepted } = only(susDominant, vi());
    expect(accepted).toHaveLength(1);
    const m = accepted[0];
    expect(names(m.chords)).toEqual(["F/G"]);
    expect(m.chords[0]).toMatchObject({ root: "G", quality: "7sus4", beats: 4 });
    expect(m.level).toBe(1);
    expect(m.provenance).toMatchObject({ evidence: "verified", attribution: "tradition" });
  });

  it.each([
    ["B4", "the leading tone against the sus 4th"],
    ["Ab4", "♭9"],
    ["Eb4", "♭13"],
    ["Db5", "♯11"],
    ["Gb4", "the major 7th"],
  ])("rejects a melody on %s (%s), with a reason", (pitch) => {
    const r = only(susDominant, vi([note(1, 1, 4, pitch)]));
    expect(r.accepted).toHaveLength(0);
    expect(r.rejected[0].reasons[0]).toMatch(/fights the sus chord/);
  });

  it.each(["G4", "C5", "D5", "F4", "A4"])("keeps a melody on %s (root, 4th, 5th, ♭7, 9th)", (pitch) => {
    expect(only(susDominant, vi([note(1, 1, 4, pitch)])).accepted).toHaveLength(1);
  });

  it("leaves a dominant with alterations, a short one, a sus or a slash chord alone", () => {
    const into = chord(2, 1, 4, "C", "maj7");
    for (const g of [chord(1, 1, 4, "G", "7", { alterations: ["b9"] }), chord(1, 1, 1, "G", "7"), chord(1, 1, 4, "G", "7sus4"), chord(1, 1, 4, "G", "7", { bass: "B" })])
      expect(only(susDominant, tuneOf([g, into])).accepted).toHaveLength(0);
  });

  it("never folds a ii–V: that is modal.susTwoFive", () => {
    const t = tuneOf([chord(1, 1, 4, "D", "m7", { func: "PD" }), chord(2, 1, 4, "G", "7", { func: "D" }), chord(3, 1, 4, "C", "maj7")]);
    expect(only(susDominant, t).accepted.every((m) => m.replaces.length === 1)).toBe(true);
  });
});

describe("modal.susTwoFive", () => {
  it("ii7 V7 → I folds into one iim7/V sus chord (L2, snippet-sourced)", () => {
    const t = tuneOf([chord(1, 1, 4, "D", "m7", { func: "PD" }), chord(2, 1, 4, "G", "7", { func: "D" }), chord(3, 1, 4, "C", "maj7")]);
    const { accepted } = only(susTwoFive, t);
    const fold = accepted.find((m) => m.replaces.length === 2)!;
    expect(names(fold.chords)).toEqual(["Dm7/G"]);
    expect(fold.chords[0].beats).toBe(8);
    expect(fold.level).toBe(2);
    expect(fold.provenance).toMatchObject({ evidence: "snippet", attribution: "player" });
  });

  it("the folded ii–V rejects the same five breakers across both bars", () => {
    const t = tuneOf(
      [chord(1, 1, 4, "D", "m7", { func: "PD" }), chord(2, 1, 4, "G", "7", { func: "D" }), chord(3, 1, 4, "C", "maj7")],
      [note(1, 1, 4, "C5"), note(2, 1, 4, "B4")],
    );
    expect(only(susTwoFive, t).rejected.some((r) => r.move.replaces.length === 2)).toBe(true);
  });
});

describe("gospel.firstInversionTonic", () => {
  it("puts the 3rd in the bass of a tonic before IV, and of one after it", () => {
    const before = only(firstInversionTonic, tuneOf([chord(1, 1, 4, "C", "maj7"), chord(2, 1, 4, "F", "maj7", { func: "PD" })])).accepted;
    expect(names(before[0].chords)).toEqual(["Cmaj7/E"]);
    expect(before[0].chords[0].bass).toBe("E");
    const after = only(firstInversionTonic, tuneOf([chord(1, 1, 4, "F", "maj7", { func: "PD" }), chord(2, 1, 4, "C", "6")])).accepted;
    expect(names(after[0].chords)).toEqual(["C6/E"]);
    expect(after[0].level).toBe(1);
  });

  it("needs a tonic chord, a IV beside it, and no bass already written", () => {
    const f = chord(2, 1, 4, "F", "maj7", { func: "PD" });
    expect(only(firstInversionTonic, tuneOf([chord(1, 1, 4, "G", "maj7", { func: "PD" }), f])).accepted).toHaveLength(0); // not tonic
    expect(only(firstInversionTonic, tuneOf([chord(1, 1, 4, "C", "maj7"), chord(2, 1, 4, "D", "m7", { func: "PD" })])).accepted).toHaveLength(0); // no IV
    expect(only(firstInversionTonic, tuneOf([chord(1, 1, 4, "C", "maj7", { bass: "G" }), f])).accepted).toHaveLength(0);
  });

  it("never rejects a melody (no hard breakers) but notes when it doubles the new bass", () => {
    const t = (p: string) => only(firstInversionTonic, tuneOf([chord(1, 1, 4, "C", "maj7"), chord(2, 1, 4, "F", "maj7", { func: "PD" })], [note(1, 1, 4, p)]));
    expect(t("E5").accepted[0].facts.doublesBass).toBe(true);
    expect(t("G4").accepted[0].facts.doublesBass).toBe(false);
  });
});

describe("gospel.walkUp", () => {
  const t = (melody: NoteEvent[] = [], beats = 4) => tuneOf([chord(1, 1, beats, "C", "maj7"), chord(Math.ceil(beats / 4) + 1, 1, 4, "F", "maj7", { func: "PD" })], melody);

  it("a bar of I before IV becomes I – ii7 – I9/3, 2+1+1", () => {
    const m = only(gospelWalkUp, t()).accepted[0];
    expect(names(m.chords)).toEqual(["Cmaj7", "Dm7", "C9/E"]);
    expect(m.chords.map((c) => c.beats)).toEqual([2, 1, 1]);
    expect(m.level).toBe(1);
    expect(m.facts.bassLine).toEqual(["C", "D", "E", "F"]);
  });

  it("a longer tonic keeps its first beats and walks the last four", () => {
    const m = only(gospelWalkUp, t([], 8)).accepted[0];
    expect(m.chords.map((c) => c.beats)).toEqual([6, 1, 1]);
    expect(m.chords[0].at).toEqual({ bar: 1, beat: 1 });
  });

  it("the report's two breakers (the IV's root and its ♯4) are caught by the generic filter on the V9/3 beat", () => {
    expect(only(gospelWalkUp, t([note(1, 4, 1, "F4")])).rejected).toHaveLength(1);
    expect(only(gospelWalkUp, t([note(1, 4, 1, "B4")])).rejected).toHaveLength(1);
    expect(only(gospelWalkUp, t([note(1, 4, 1, "E4")])).accepted).toHaveLength(1);
  });

  it("needs a full bar, and a IV after it", () => {
    expect(only(gospelWalkUp, tuneOf([chord(1, 1, 2, "C", "maj7"), chord(1, 3, 2, "F", "maj7")])).accepted).toHaveLength(0);
    expect(only(gospelWalkUp, tuneOf([chord(1, 1, 4, "C", "maj7"), chord(2, 1, 4, "G", "7", { func: "D" })])).accepted).toHaveLength(0);
  });
});

describe("harris.sixDiminished", () => {
  const maj = (melody: NoteEvent[] = [], beats = 4) => tuneOf([chord(1, 1, beats, "C", "maj7")], melody);

  it("a bar of Imaj7 alternates C6 and B°7, one beat each, at L2", () => {
    const m = only(sixDiminished, maj()).accepted[0];
    expect(names(m.chords)).toEqual(["C6", "Bdim7", "C6", "Bdim7"]);
    expect(m.chords.map((c) => c.beats)).toEqual([1, 1, 1, 1]);
    expect(m.level).toBe(2);
    expect(m.provenance).toMatchObject({ evidence: "verified", attribution: "tradition" });
  });

  it("two beats make one pair; the minor form is Cm6 and B°7", () => {
    expect(names(only(sixDiminished, maj([], 2)).accepted[0].chords)).toEqual(["C6", "Bdim7"]);
    const minor = only(sixDiminished, tuneOf([chord(1, 1, 4, "C", "m7")], [], "minor")).accepted[0];
    expect(names(minor.chords)).toEqual(["Cm6", "Bdim7", "Cm6", "Bdim7"]);
  });

  it("holds the slot rule: 1 3 5 6 on the 6th chord's beats, 2 4 ♭6 7 on the diminished's", () => {
    const at = (beat: number, p: string) => only(sixDiminished, maj([note(1, beat, 1, p)]));
    expect(at(1, "E5").accepted).toHaveLength(1); // 3 on a 6th beat
    expect(at(2, "D5").accepted).toHaveLength(1); // 2 on a dim beat
    expect(at(2, "B4").accepted).toHaveLength(1); // 7 on a dim beat
    expect(at(1, "D5").rejected).toHaveLength(1); // 2 on a 6th beat
    expect(at(2, "E5").rejected).toHaveLength(1); // 3 on a dim beat
    expect(at(1, "Db5").rejected).toHaveLength(1); // ♭2: off the scale
    expect(at(1, "F#5").rejected).toHaveLength(1); // ♯4: off the scale
    expect(at(3, "Bb4").rejected).toHaveLength(1); // ♭7: off the scale
  });

  it("in minor, ♭3 is a 6th-chord tone and the major 3rd is not", () => {
    const m = (p: string) => only(sixDiminished, tuneOf([chord(1, 1, 4, "C", "m7")], [note(1, 1, 1, p)], "minor"));
    expect(m("Eb5").accepted).toHaveLength(1);
    expect(m("E5").rejected).toHaveLength(1);
    expect(m("Bb4").rejected).toHaveLength(1); // ♭7: the report's minor breaker
  });

  it("leaves a non-tonic chord, a short one, or a slash chord alone", () => {
    expect(only(sixDiminished, tuneOf([chord(1, 1, 4, "F", "maj7", { func: "PD" })])).accepted).toHaveLength(0);
    expect(only(sixDiminished, tuneOf([chord(1, 1, 1, "C", "maj7")])).accepted).toHaveLength(0);
    expect(only(sixDiminished, tuneOf([chord(1, 1, 4, "C", "maj7", { bass: "E" })])).accepted).toHaveLength(0);
  });
});

describe("the pack as a whole (E2)", () => {
  const all = [...BUNDLED_TUNES, someday, coopBlues];

  it("is part of RULES, after the standard 17", () => {
    expect(RESEARCH_RULES).toHaveLength(5);
    expect(RULES).toHaveLength(22);
    expect(RULES.slice(17).map((r) => r.id)).toEqual(RESEARCH_RULES.map((r) => r.id));
  });

  it("runs next to the standard rules on every bundled tune in 12 keys, each move carrying its provenance", () => {
    let seen = 0;
    for (const tune of all)
      for (const k of KEYS) {
        const { accepted, rejected } = generateMoves(transposeTune(tune, k), RULES);
        for (const m of [...accepted, ...rejected.map((r) => r.move)].filter((x) => RESEARCH_RULES.some((r) => r.id === x.ruleId))) {
          seen++;
          expect(m.provenance, m.id).toBeDefined();
          // the evidence gate: nothing unverified below L3
          if (m.provenance!.evidence === "unverified") expect(m.level, m.id).toBeGreaterThanOrEqual(3);
          expect(m.provenance!.sources.length, m.id).toBeGreaterThan(0);
        }
      }
    expect(seen).toBeGreaterThan(0);
  });

  it("every rule declares its default provenance and a pedagogy", () => {
    for (const r of RESEARCH_RULES) {
      expect(r.provenance, r.id).toBeDefined();
      expect(r.pedagogy?.formula, r.id).toBeTruthy();
      if (r.provenance!.evidence === "unverified") throw new Error(`${r.id} is unverified: it needs the owner's OK before it ships at L1–L2`);
    }
  });
});
