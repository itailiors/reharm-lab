import { describe, expect, it } from "vitest";
import {
  buildPathway,
  checkLineNote,
  chordTones,
  chroma,
  generateMoves,
  KEYS,
  mod,
  nearestMotion,
  transposeTune,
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

        it("has one stop per chord shown, each on one of its chord's line targets for this voice", () => {
          expect(l.stops.map((s) => s.chordId)).toEqual(shown.map((c) => c.id));
          shown.forEach((c, i) => expect(lineTargets(c, voice).map((t) => t.note)).toContain(l.stops[i].note));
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
          expect(s).toMatch(voice === "tenor" ? /^The tenor creeps through the changes: start on / : /^One note glides through the changes: start on /);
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

describe("the tenor: a chromatic inner line (DESIGN.md §§1, 3: the (○ Tenor) pill, L3/L4)", () => {
  // a constant-structure chain down in half steps: the tenor rides the 5ths, the guide tones can't
  const chain = [chord("a", 1, "A", "m7"), chord("b", 2, "Ab", "7"), chord("c", 3, "G", "m7"), chord("d", 4, "Gb", "7")];

  it("creeps by half steps where the guide-tone line jumps", () => {
    const tenor = threadLine(chain, "tenor");
    expect(tenor.map((s) => s.note)).toEqual(["E", "Eb", "D", "Db"]);
    expect(tenor.map((s) => s.degree)).toEqual(["5", "5", "5", "5"]);
    expect(tenor.map((s) => s.semitones)).toEqual([0, -1, -1, -1]);
    expect(threadLine(chain, "3rd").map((s) => s.note)).toEqual(["C", "C", "Bb", "Bb"]);
  });

  it("never takes the root (the bass has it) and may take a listed tension", () => {
    expect(lineTargets(chord("x", 1, "C", "7"), "tenor").map((t) => t.note)).toEqual(["E", "G", "Bb"]);
    const g13: ChordEvent = { ...chord("y", 1, "Gb", "7"), extensions: ["9", "13"], alterations: ["#11"] };
    expect(lineTargets(g13, "tenor").map((t) => t.degree)).toEqual(["3", "5", "b7", "9", "13", "#11"]);
    expect(lineTargets(g13, "tenor").map((t) => t.note)).toEqual(["Bb", "Db", "Fb", "Ab", "Eb", "C"]);
  });

  it("Co-op Blues at L3 (hand-checked): the gospel turnaround and the tritone subs make it creep G → G♭ → F ~ F → F♭ → D", () => {
    const shown = atLevel(3);
    const l = hiddenLine(original, shown, "tenor");
    expect(shown.map((c) => c.at.bar)).toEqual([1, 2, 2, 3, 4, 4, 5, 6, 7, 8, 8, 9, 10, 10, 11, 11, 12, 12]);
    // F6 · Gm9 C7(♭9) · F6 · Cm7 F7 · B♭7 · B°7 · F6 · Am7♭5 A♭9 · Gm7 · B♭/C G♭13(♯11) · F6 A♭9 · Gm7 C7
    expect(l.stops.map((s) => s.note)).toEqual(["C", "Bb", "Bb", "A", "Bb", "A", "Ab", "Ab", "A", "G", "Gb", "F", "F", "Fb", "D", "Eb", "D", "E"]);
    expect(l.stops.map((s) => s.degree)).toEqual(["5", "b3", "b7", "3", "b7", "3", "b7", "bb7", "3", "b7", "b7", "b7", "4", "b7", "6", "5", "5", "3"]);
    expect(l.stops.map((s) => s.semitones)).toEqual([0, -2, 0, -1, 1, -1, -1, 0, 1, -2, -1, -1, 0, -1, -2, 1, -1, 2]);
    // F6 in bar 11 is back on the written tenor (D): the reharm left that chord alone
    expect(l.stops[14].changed).toBe(false);
    expect(l.stops[0].changed).toBe(false);
    expect(l.ghost.length).toBeGreaterThan(0);
    expect(lineSentence(l)).toBe(
      "The tenor creeps through the changes: start on C over F6, then step down a whole step to B♭ on Gm9, then hold it across C7(♭9), then slide down a half step to A on F6.",
    );
  });

  for (const level of [0, 1, 2, 3, 4]) {
    describe(`Co-op Blues at L${level}`, () => {
      const shown = atLevel(level);
      const l = hiddenLine(original, shown, "tenor");
      const byId = new Map([...original, ...shown].map((c) => [c.id, c]));

      it("every note is a chord tone or listed tension of its chord, spelled as the chord spells it, never the root", () => {
        for (const s of [...l.stops, ...l.base]) {
          const c = byId.get(s.chordId)!;
          expect(chordTones(c).map((t) => t.note)).toContain(s.note);
          expect(chordTones(c).find((t) => t.note === s.note)?.degree).toBe(s.degree);
          expect(chroma(s.note)).not.toBe(chroma(c.root));
          expect(s.midi % 12).toBe(chroma(s.note));
        }
      });

      it("always moves by nearest motion: a hold when it can, else a half step, else the next nearest", () => {
        for (const line of [l.stops, l.base]) {
          for (let i = 1; i < line.length; i++) {
            const c = byId.get(line[i].chordId)!;
            const best = nearestMotion(line[i - 1].note, lineTargets(c, "tenor"));
            expect(Math.abs(line[i].semitones), `${line[i].chordId}`).toBe(Math.abs(best.semitones));
            expect(mod(chroma(line[i - 1].note) + line[i].semitones, 12)).toBe(chroma(line[i].note));
          }
        }
      });

      it("is deterministic", () => {
        expect(hiddenLine(structuredClone(original), structuredClone(shown), "tenor")).toEqual(l);
      });
    });
  }

  it("is the same line in every key (transposition invariance)", () => {
    for (const level of [3, 4]) {
      const shown = atLevel(level);
      const l = hiddenLine(original, shown, "tenor");
      for (const key of KEYS) {
        const t = (cs: ChordEvent[]) => transposeTune({ ...referenceTune, harmony: cs }, key).harmony;
        const shift = mod(chroma(key) - chroma(referenceTune.key.tonic), 12);
        const k = hiddenLine(t(original), t(shown), "tenor");
        expect(k.stops.map((s) => s.degree), key).toEqual(l.stops.map((s) => s.degree));
        expect(k.stops.map((s) => s.semitones), key).toEqual(l.stops.map((s) => s.semitones));
        expect(k.stops.map((s) => s.changed), key).toEqual(l.stops.map((s) => s.changed));
        expect(k.stops.map((s) => chroma(s.note)), key).toEqual(l.stops.map((s) => mod(chroma(s.note) + shift, 12)));
        expect(k.ghost.map((r) => r.map((s) => s.chordId)), key).toEqual(l.ghost.map((r) => r.map((s) => s.chordId)));
      }
    }
  });

  it("the words: a run of half steps is one move, and the roles say how each note arrived", () => {
    const l = hiddenLine(chain, chain, "tenor");
    expect(lineSentence(l)).toBe("The tenor creeps through the changes: start on E over Am7, then creep down in half steps through E♭, D and D♭ (over A♭7, Gm7 and G♭7).");
    expect(lineRoles(l.stops, 0, 5, "tenor")).toEqual(["E (5th of Am7)", "E♭ (5th of A♭7, ½ step down)", "D (5th of Gm7, ½ step down)", "D♭ (5th of G♭7, ½ step down)"]);
    // the guide-tone voices keep their words
    expect(lineRoles(threadLine(twoFive), 0, 5, "3rd")).toEqual(["F (♭3rd of Dm7)", "E (3rd of Cmaj7)"]);
  });

  it("Now you play it on the tenor: each half step is a step, a slip says which way the line goes, a clean pass says tenor", () => {
    const stops = threadLine(chain, "tenor"); // E, E♭, D, D♭
    expect(lineSteps(stops)).toEqual([0, 1, 2, 3]);
    let s = checkLineNote(stops, startLineCheck(), 64); // E4
    s = checkLineNote(stops, s, 67); // G4: wrong
    expect(s.marks[1]).toEqual({ right: false, slip: "G" });
    expect(lineCheckReadout(stops, s, "tenor")).toBe("Not G: over A♭7 (bar 2) the line is on the chord's 5th: it slides a half step down from E.");
    for (const m of [63, 62, 61]) s = checkLineNote(stops, s, m);
    expect(s.done).toBe(true);
    expect(lineCheckReadout(stops, s, "tenor")).toBe("Bar 2 slipped: you played G over A♭7. The line has E♭ there.");
    let clean = startLineCheck();
    for (const m of [52, 75, 50, 61]) clean = checkLineNote(stops, clean, m); // any octave
    expect(lineClean(clean)).toBe(true);
    expect(lineCheckReadout(stops, clean, "tenor")).toBe("Clean: every note of the tenor line landed on the change.");
    expect(lineCheckReadout(stops, clean)).toBe("Clean: every guide tone landed on the change.");
  });
});
