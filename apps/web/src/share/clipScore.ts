import { absBeat, midiOf, symbol, voiceProgression, type ChordEvent, type Tune } from "@reharm/theory-core";

/**
 * The before-and-after clip: the same few bars twice, first with the chords as written, then with
 * your version, melody on top both times. Every pitch comes from theory-core (`voiceProgression`
 * for the chords, the tune's own melody); this file only lays them out in seconds.
 */

interface ClipEvent {
  midis: number[];
  /** Seconds from the start of the clip. */
  at: number;
  seconds: number;
  vel?: number;
}

export interface ClipScore {
  events: ClipEvent[];
  /** Seconds where "Before" and "After" start (for the on-screen label). */
  steps: [number, number];
  /** Whole clip length in seconds, the ring-out included. */
  seconds: number;
  fromBar: number;
  toBar: number;
}

/** Each half stays under this, so the clip is short enough to post. */
const MAX_HALF_SECONDS = 12;
const GAP_BEATS = 2;
const RING = 1.5;

/** The first bar where the two sets of chords differ (null: they don't). */
export function firstChangedBar(before: readonly ChordEvent[], after: readonly ChordEvent[]): number | null {
  const key = (c: ChordEvent) => `${c.at.bar}.${c.at.beat}:${symbol(c)}`;
  const a = new Set(before.map(key));
  const b = new Set(after.map(key));
  const bars = [...before.filter((c) => !b.has(key(c))), ...after.filter((c) => !a.has(key(c)))].map((c) => c.at.bar);
  return bars.length ? Math.min(...bars) : null;
}

export function clipScore(tune: Tune, before: readonly ChordEvent[], after: readonly ChordEvent[], totalBars: number): ClipScore | null {
  const changed = firstChangedBar(before, after);
  if (changed === null) return null;
  const bpb = tune.meter[0];
  const secPerBeat = 60 / Math.max(40, tune.tempo);
  const maxBars = Math.max(2, Math.floor(MAX_HALF_SECONDS / (secPerBeat * bpb)));
  // one bar of run-up before the first change, so the ear hears where it was going
  const fromBar = Math.max(1, changed - 1);
  const toBar = Math.min(totalBars, fromBar + Math.min(8, maxBars) - 1);
  const start = (fromBar - 1) * bpb;
  const end = toBar * bpb;
  const halfBeats = end - start;

  const half = (chords: readonly ChordEvent[], offsetBeats: number): ClipEvent[] => {
    const inWindow = chords.filter((c) => {
      const s = absBeat(c.at, bpb);
      return s < end && s + c.beats > start;
    });
    const voiced = voiceProgression(inWindow);
    const out: ClipEvent[] = [];
    inWindow.forEach((c, i) => {
      const s = Math.max(start, absBeat(c.at, bpb));
      const e = Math.min(end, absBeat(c.at, bpb) + c.beats);
      const v = voiced[i];
      out.push({ midis: [v.bass, ...v.upper], at: (offsetBeats + s - start) * secPerBeat, seconds: (e - s) * secPerBeat * 0.95, vel: 0.45 });
    });
    for (const n of tune.melody) {
      const s = absBeat(n.at, bpb);
      if (s < start || s >= end) continue;
      const e = Math.min(end, s + n.beats);
      out.push({ midis: [midiOf(n.pitch)], at: (offsetBeats + s - start) * secPerBeat, seconds: (e - s) * secPerBeat * 0.9, vel: 0.7 });
    }
    return out;
  };

  const afterAt = halfBeats + GAP_BEATS;
  const events = [...half(before, 0), ...half(after, afterAt)].sort((a, b) => a.at - b.at);
  return {
    events,
    steps: [0, afterAt * secPerBeat],
    seconds: (afterAt + halfBeats) * secPerBeat + RING,
    fromBar,
    toBar,
  };
}
