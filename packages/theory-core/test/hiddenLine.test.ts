import { describe, expect, it } from "vitest";
import {
  buildPathway,
  checkLineNote,
  chroma,
  generateMoves,
  hiddenLine,
  lineCheckReadout,
  lineClean,
  lineRoles,
  lineSentence,
  lineSteps,
  lineTargets,
  realize,
  referenceTune,
  sortedHarmony,
  startLineCheck,
  threadLine,
  LINE_VOICES,
  type ChordEvent,
  type Quality,
} from "../src";

/*
 * The Hidden Line (docs/DESIGN.md §§1, 3, 6, 7): the inner voice threaded over the changes the
 * dial shows, the written (L0) line it is drawn over, and the "Now you play it" check.
 */

const chord = (id: string, bar: number, root: string, quality: Quality): ChordEvent => ({
  id,
  at: { bar, beat: 1 },
  beats: 4,
  root,
  quality,
  extensions: [],
  alterations: [],
});
const twoFive = [chord("a", 1, "D", "m7"), chord("b", 2, "G", "7"), chord("c", 3, "C", "maj7")];
const subbed = [twoFive[0], chord("b2", 2, "Db", "7"), twoFive[2]];

const original = sortedHarmony(referenceTune);
const { accepted } = generateMoves(referenceTune);
const atLevel = (level: number) => (level === 0 ? original : realize(referenceTune, buildPathway(accepted, level)));

describe("threadLine: a guide-tone line over a ii–V–I", () => {
  it("from the 3rd: F held from Dm7 into G7 (its ♭7th), then down a half step to E", () => {
    const line = threadLine(twoFive, "3rd");
    expect(line.map((s) => s.note)).toEqual(["F", "F", "E"]);
    expect(line.map((s) => s.degree)).toEqual(["b3", "b7", "3"]);
    expect(line.map((s) => s.semitones)).toEqual([0, 0, -1]);
  });

  it("from the 7th: C down to B (G7's 3rd), held as Cmaj7's 7th", () => {
    const line = threadLine(twoFive, "7th");
    expect(line.map((s) => s.note)).toEqual(["C", "B", "B"]);
    expect(line.map((s) => s.semitones)).toEqual([0, -1, 0]);
  });

  it("puts the line in a tenor register and keeps the MIDI note on the spelled note", () => {
    for (const s of threadLine(twoFive, "3rd")) {
      expect(s.midi % 12).toBe(chroma(s.note));
      expect(s.midi).toBeGreaterThanOrEqual(53);
      expect(s.midi).toBeLessThanOrEqual(76);
    }
  });
});

describe("hiddenLine: the line over a reharm, and the L0 ghost under it", () => {
  it("on the written changes the line is the written line: nothing changed, no ghost", () => {
    const l = hiddenLine(twoFive, twoFive);
    expect(l.stops).toEqual(l.base);
    expect(l.ghost).toEqual([]);
  });

  it("a tritone sub keeps the note (G7's ♭7th is D♭7's 3rd) and the ghost runs under the changed bar", () => {
    const l = hiddenLine(twoFive, subbed);
    expect(l.stops.map((s) => s.note)).toEqual(["F", "F", "E"]);
    expect(l.stops[1].degree).toBe("3");
    expect(l.stops.map((s) => s.changed)).toEqual([false, true, false]);
    // one run: the replaced G7, with the shared stops either side
    expect(l.ghost.map((run) => run.map((s) => s.chordId))).toEqual([["a", "b", "c"]]);
  });

  for (const level of [0, 1, 2, 3, 4]) {
    for (const voice of LINE_VOICES) {
      describe(`Co-op Blues at L${level}, from the ${voice}`, () => {
        const shown = atLevel(level);
        const l = hiddenLine(original, shown, voice);

        it("has one stop per chord shown, each on a guide tone of its chord", () => {
          expect(l.stops.map((s) => s.chordId)).toEqual(shown.map((c) => c.id));
          shown.forEach((c, i) => expect(lineTargets(c).map((t) => t.note)).toContain(l.stops[i].note));
        });

        it("moves by nearest motion (at most a tritone), holds are zero steps", () => {
          l.stops.forEach((s, i) => {
            expect(Math.abs(s.semitones)).toBeLessThanOrEqual(6);
            if (i > 0) expect(s.semitones === 0).toBe(chroma(s.note) === chroma(l.stops[i - 1].note));
          });
        });

        it("marks a stop changed exactly when it leaves the written line", () => {
          const written = new Map(l.base.map((s) => [s.chordId, s]));
          for (const s of l.stops) {
            const w = written.get(s.chordId);
            expect(s.changed).toBe(!w || chroma(w.note) !== chroma(s.note));
          }
        });

        it("draws a ghost only where the line leaves the written one", () => {
          if (level === 0) {
            expect(l.ghost).toEqual([]);
            expect(l.stops.every((s) => !s.changed)).toBe(true);
          }
          const baseIds = new Set(l.base.map((s) => s.chordId));
          for (const run of l.ghost) {
            expect(run.length).toBeGreaterThanOrEqual(2);
            for (const s of run) expect(baseIds.has(s.chordId)).toBe(true);
          }
        });

        it("writes a plain sentence with no percentages", () => {
          const s = lineSentence(l);
          expect(s).toMatch(/^One note glides through the changes: start on /);
          expect(s).not.toMatch(/%/);
        });
      });
    }
  }

  it("the dial changes the line: some level above L0 leaves the written line", () => {
    const levels = [1, 2, 3, 4].map((lv) => hiddenLine(original, atLevel(lv)));
    expect(levels.some((l) => l.ghost.length > 0)).toBe(true);
  });

  it("is deterministic", () => {
    expect(hiddenLine(original, atLevel(3))).toEqual(hiddenLine(original, atLevel(3)));
  });
});

describe("the words", () => {
  it("says what the line does", () => {
    expect(lineSentence(hiddenLine(twoFive, twoFive))).toBe(
      "One note glides through the changes: start on F over Dm7, then hold it across G7, then step down a half step to E on Cmaj7.",
    );
    expect(lineSentence(hiddenLine(twoFive, subbed))).toBe(
      "One note glides through the changes: start on F over Dm7, then hold it across D♭7, then step down a half step to E on Cmaj7.",
    );
  });

  it("names each new note's role for the expert layer", () => {
    expect(lineRoles(threadLine(twoFive))).toEqual(["F (♭3rd of Dm7)", "E (3rd of Cmaj7)"]);
  });
});

describe("Now you play it: the check", () => {
  const stops = threadLine(twoFive); // F, F (held), E
  const midi = { F4: 65, F3: 53, E4: 64, G4: 67 };

  it("asks only for the new notes (a held note is not played again)", () => {
    expect(lineSteps(stops)).toEqual([0, 2]);
  });

  it("a clean pass, in any octave", () => {
    let s = startLineCheck();
    expect(lineCheckReadout(stops, s)).toBe("Voice dropped: play the line on your keys, starting over Dm7.");
    s = checkLineNote(stops, s, midi.F3);
    expect(s.marks[0]).toEqual({ right: true });
    expect(lineCheckReadout(stops, s)).toBe("Next: the note over Cmaj7 (bar 3).");
    s = checkLineNote(stops, s, midi.E4);
    expect(s.done).toBe(true);
    expect(lineClean(s)).toBe(true);
    expect(lineCheckReadout(stops, s)).toBe("Clean: every guide tone landed on the change.");
  });

  it("a wrong note is circled, waits for the right one, and is named at the end", () => {
    let s = checkLineNote(stops, startLineCheck(), midi.G4);
    expect(s.step).toBe(0);
    expect(s.marks[0]).toEqual({ right: false, slip: "G" });
    expect(lineCheckReadout(stops, s)).toBe("Not G: over Dm7 (bar 1) the line is on the chord's ♭3rd.");
    s = checkLineNote(stops, s, midi.F4);
    s = checkLineNote(stops, s, midi.E4);
    expect(s.done).toBe(true);
    expect(lineClean(s)).toBe(false);
    expect(lineCheckReadout(stops, s)).toBe("Bar 1 slipped: you played G over Dm7. The line has F there.");
  });

  it("ignores notes once the line is done", () => {
    let s = startLineCheck();
    for (const m of [midi.F4, midi.E4]) s = checkLineNote(stops, s, m);
    expect(checkLineNote(stops, s, midi.G4)).toEqual(s);
  });
});
