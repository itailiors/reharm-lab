import { chroma, guideTones, mod, type ChordEvent, type LineStop } from "@reharm/theory-core";

/*
 * What "Hear the line" plays (DESIGN.md §6, pass 1): a light shell under each chord (root low,
 * the other guide tone) with the line's own note brought forward. With `withLine` false the voice
 * is dropped, so the player can fill it in (pass 2). Pure: `player.playScore` takes these events.
 */
export interface ScoreEvent {
  midis: number[];
  /** Seconds from the start. */
  at: number;
  seconds: number;
  vel: number;
}

export const LINE_VEL = 0.85;
export const SHELL_VEL = 0.4;

/** The shell under one stop: the chord's root in the bass, its other guide tone just under the line. */
export function shellMidis(stop: LineStop, chord: ChordEvent): number[] {
  const bass = 36 + mod(chroma(chord.bass ?? chord.root) - 36, 12);
  const other = guideTones(chord).find((t) => chroma(t.note) !== chroma(stop.note));
  if (!other) return [bass];
  // the nearest of that note below the line (a different pitch class, so never the line's own key)
  let m = stop.midi - mod(stop.midi - chroma(other.note), 12);
  if (m - bass < 7) m += 12;
  return [bass, m];
}

export function lineScore(stops: LineStop[], chords: ChordEvent[], tempo: number, beatsPerBar: number, withLine = true): { events: ScoreEvent[]; steps: number[] } {
  const spb = 60 / tempo;
  const byId = new Map(chords.map((c) => [c.id, c]));
  const t0 = stops.length ? ((stops[0].at.bar - 1) * beatsPerBar + stops[0].at.beat - 1) * spb : 0;
  const events: ScoreEvent[] = [];
  const steps: number[] = [];
  for (const s of stops) {
    const at = ((s.at.bar - 1) * beatsPerBar + s.at.beat - 1) * spb - t0;
    const seconds = s.beats * spb;
    steps.push(at);
    const c = byId.get(s.chordId);
    if (c) events.push({ midis: shellMidis(s, c), at, seconds, vel: SHELL_VEL });
    // a held note isn't struck again: it rings on from where it started
    if (withLine && (s === stops[0] || s.semitones !== 0)) events.push({ midis: [s.midi], at, seconds: heldFor(stops, s) * spb, vel: LINE_VEL });
  }
  return { events, steps };
}

/** Beats a line note sounds: its own chord plus every chord it is held through. */
function heldFor(stops: LineStop[], s: LineStop): number {
  let i = stops.indexOf(s);
  let beats = s.beats;
  while (i + 1 < stops.length && stops[i + 1].semitones === 0) beats += stops[++i].beats;
  return beats;
}
