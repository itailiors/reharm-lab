import type { LineNoteEval } from "@reharm/theory-core";
import { describe, expect, it } from "vitest";
import { callPhrase, capHeld, endNote, ghostTimings, KEEP_PASSES, phraseIndex, startNote, summarise, tradeSpanBars, type HeatNote } from "./heatTape";

const ev = (verdict: LineNoteEval["verdict"]): LineNoteEval => ({ midi: 60, name: "C", role: "1", verdict, inScale: true });
let nextId = 1;
const note = (o: Partial<HeatNote> & { start: number }): HeatNote => ({
  id: nextId++,
  midi: 60,
  end: null,
  pass: 0,
  chordSymbol: "C7",
  ev: ev("chord-tone"),
  passing: false,
  landing: false,
  ...o,
});

describe("notes on the tape", () => {
  it("a new strike closes the note still held on its pitch, and old passes fall off", () => {
    const held = note({ start: 1, midi: 64, pass: 1 });
    const old = note({ start: 0, end: 0.5, pass: 0 });
    const next = startNote([old, held], note({ start: 2, midi: 64, pass: KEEP_PASSES }), 2);
    expect(next.map((n) => n.start)).toEqual([1, 2]); // pass 0 is now too old
    expect(next[0].end).toBe(2);
    expect(next[1].end).toBeNull();
  });

  it("a key-up closes its note; an unheld pitch leaves the array untouched", () => {
    const ns = [note({ start: 1, midi: 62 })];
    expect(endNote(ns, 70, 2, 48)).toBe(ns);
    expect(endNote(ns, 62, 2, 48)[0].end).toBe(2);
    // no beat (stopped) or a beat before the start (the loop wrapped): a quarter beat, inside the loop
    expect(endNote(ns, 62, null, 48)[0].end).toBe(1.25);
    expect(endNote([note({ start: 47.9, midi: 62 })], 62, 0.5, 48)[0].end).toBe(48);
  });

  it("closing decides passing tones: a short off-beat avoid note passes, a held one doesn't", () => {
    const [short] = endNote([note({ start: 1.5, ev: ev("avoid") })], 60, 1.75, 48);
    const [long] = endNote([note({ start: 1.5, ev: ev("avoid") })], 60, 3.5, 48);
    expect(short.passing).toBe(true);
    expect(long.passing).toBe(false);
  });

  it("stopping caps every held note at the stop beat, or a quarter beat when it's unusable", () => {
    const capped = capHeld([note({ start: 2 }), note({ start: 5 }), note({ start: 1, end: 1.5 })], 4, 48);
    expect(capped.map((n) => n.end)).toEqual([4, 5.25, 1.5]);
  });
});

describe("summarise", () => {
  it("counts verdicts, strong-beat chord tones, landings and held avoid notes", () => {
    const st = summarise([
      note({ start: 0, end: 1, landing: true }),
      note({ start: 1, end: 2, ev: ev("avoid") }),
      note({ start: 1.5, end: 1.7, ev: ev("avoid"), passing: true }),
      note({ start: 2.5, end: 3, ev: ev("tension") }),
    ]);
    expect(st.n).toBe(4);
    expect(st.pct("avoid")).toBe(50);
    expect(st.strong).toBe(50); // beats 0 and 1 are strong; one of them is a chord tone
    expect(st.landings).toBe(1);
    expect(st.realAvoid).toBe(1);
  });

  it("an empty pass has no strong-beat figure", () => {
    expect(summarise([]).strong).toBeNull();
  });
});

describe("trading", () => {
  it("phrases count across choruses: a 12-bar blues trading 4s opens chorus 2 on the Ghost", () => {
    const span = 48;
    const phrase = 16;
    expect([0, 16, 32].map((b) => phraseIndex(0, span, b, 0, phrase) % 2)).toEqual([0, 1, 0]);
    expect(phraseIndex(1, span, 0, 0, phrase) % 2).toBe(1);
  });

  it("the trade span fits the loop: a 2-bar loop trades 1 bar each", () => {
    expect(tradeSpanBars(4, 2)).toBe(1);
    expect(tradeSpanBars(4, 12)).toBe(4);
    expect(tradeSpanBars(0, 12)).toBe(0);
  });

  it("the call is the pass's notes in the window, held ones cut at its end", () => {
    const ns = [note({ start: 1, end: 2 }), note({ start: 3 }), note({ start: 3, end: 4, pass: 1 }), note({ start: 9, end: 10 })];
    expect(callPhrase(ns, 0, 0, 8)).toEqual([
      { midi: 60, start: 1, end: 2 },
      { midi: 60, start: 3, end: 8 },
    ]);
  });

  it("Ghost notes are timed from now at the tempo, detached, and never run into the next", () => {
    const t = ghostTimings(
      [
        { start: 2, end: 3 },
        { start: 2.5, end: 4 },
      ],
      1,
      120,
    );
    expect(t[0].delayMs).toBe(500);
    expect(t[0].durSec).toBeCloseTo(0.25 * 0.76);
    expect(t[1].durSec).toBeCloseTo(0.75 * 0.82);
  });
});
