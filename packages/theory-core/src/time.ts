import { chroma, pitchClass } from "./pitch";
import type { ChordEvent, NoteEvent, TimePos, Tune } from "./types";

export const absBeat = (p: TimePos, beatsPerBar: number) => (p.bar - 1) * beatsPerBar + (p.beat - 1);

export function posFromAbs(abs: number, beatsPerBar: number): TimePos {
  const bar = Math.floor(abs / beatsPerBar) + 1;
  return { bar, beat: abs - (bar - 1) * beatsPerBar + 1 };
}

export function eventSpan(e: { at: TimePos; beats: number }, beatsPerBar: number): [number, number] {
  const s = absBeat(e.at, beatsPerBar);
  return [s, s + e.beats];
}

/** Melody notes sounding at any point inside [start, end). */
export function melodyIn(tune: Tune, start: number, end: number): NoteEvent[] {
  const bpb = tune.meter[0];
  return tune.melody.filter((n) => {
    const [s, e] = eventSpan(n, bpb);
    return s < end && e > start;
  });
}

/** Length of the form in bars: the sections if present, otherwise the last bar with a chord. */
export function formBars(tune: Tune): number {
  return Math.max(0, ...tune.sections.map((s) => s.startBar + s.bars - 1)) || Math.max(0, ...tune.harmony.map((c) => c.at.bar));
}

export function sortedHarmony(tune: Tune): ChordEvent[] {
  const bpb = tune.meter[0];
  return [...tune.harmony].sort((a, b) => absBeat(a.at, bpb) - absBeat(b.at, bpb));
}

const HOLD_EPS = 1e-6;

/**
 * The one note sounding through [from, to), if the melody (`notes`, already limited to the chord)
 * holds a single pitch class there with no gap: a tie or repeated strikes of the same note count.
 * Returns the note heard over the span (its octave), or null. Shared by One Note on Top and any
 * rule that builds harmony under a held melody note.
 */
export function heldMelodyNote(notes: NoteEvent[], bpb: number, chordStart: number, from: number, to: number): NoteEvent | null {
  if (!notes.length) return null;
  const c = chroma(pitchClass(notes[0].pitch));
  if (notes.some((n) => chroma(pitchClass(n.pitch)) !== c)) return null;
  const spans = notes.map((n) => eventSpan(n, bpb)).sort((a, b) => a[0] - b[0]);
  let covered = from;
  for (const [s, e] of spans) {
    if (s > covered + HOLD_EPS) break;
    covered = Math.max(covered, e);
  }
  if (covered < to - HOLD_EPS) return null;
  // the note heard over the span (the last one that starts before it ends), for its octave
  const inSpan = notes.filter((n) => eventSpan(n, bpb)[0] < to - HOLD_EPS && eventSpan(n, bpb)[1] > from + HOLD_EPS);
  return inSpan[inSpan.length - 1] ?? (chordStart <= from ? notes[0] : null);
}
