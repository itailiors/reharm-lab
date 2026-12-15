import { romanFor } from "./analysis";
import { symbol } from "./chords";
import { classifyNote } from "./melody";
import { chroma, mod, transpose } from "./pitch";
import { melodyIn, eventSpan, sortedHarmony } from "./time";
import type { ChordEvent, NoteEvent, Quality, Tune } from "./types";

/*
 * Same Tune, New Mood: one tune, re-coloured as Sad, Dreamy, Spooky, Jazz, Bittersweet or Neo-soul.
 *
 * Each mood is a recipe of chord swaps written relative to the key (a IV, a V7, the tonic…), so it
 * works in any key and on any major-key tune. For every chord the recipe lists candidates, best
 * first; the first one that keeps every melody note under it free of avoid notes (`classifyNote`)
 * wins, and a chord with no candidate that fits stays as written. Deterministic: no randomness, no
 * model. The melody check is the same one the move engine uses, so a mood never puts a clash under
 * the tune.
 */

/** Every Same Tune, New Mood tune id starts with this; the web app uses it to load the tunes and show the mood row. */
export const MOOD_ID_PREFIX = "mood-";
export const isMoodTuneId = (id: string) => id.startsWith(MOOD_ID_PREFIX);

export type MoodId = "sad" | "dreamy" | "spooky" | "jazz" | "bittersweet" | "neosoul";

export interface MoodInfo {
  id: MoodId;
  label: string;
  /** One line, for a newcomer: what the mood does to the tune. */
  blurb: string;
}

export const MOODS: readonly MoodInfo[] = [
  { id: "sad", label: "Sad", blurb: "Borrows chords from the minor key, so the same melody sounds like a goodbye." },
  { id: "dreamy", label: "Dreamy", blurb: "Adds soft 7ths, 9ths and floating sus chords: the tune drifts instead of marching." },
  { id: "spooky", label: "Spooky", blurb: "Swaps in dark minor, diminished and tritone chords, so every bar sounds like a creaking door." },
  { id: "jazz", label: "Jazz", blurb: "Fills the gaps with ii–V moves and rich 7th chords: the way a jazz pianist would play it." },
  { id: "bittersweet", label: "Bittersweet", blurb: "Stays in major, then lets one minor chord in: happy and sad at the same time, like a last day of summer." },
  { id: "neosoul", label: "Neo-soul", blurb: "Lush 9ths, 11ths and 13ths that slide down by step: warm, laid back, a little late on purpose." },
];

export const isMoodId = (s: string | null | undefined): s is MoodId => MOODS.some((m) => m.id === s);
export const moodInfo = (id: MoodId) => MOODS.find((m) => m.id === id)!;

/** A chord written as a step above the key's tonic ("b6" = A♭ in C) and a quality. */
interface Cand {
  deg: string;
  q: Quality;
  ext?: string[];
  alt?: string[];
}
/** One chord, or two that split its beats in half. */
type Option = Cand | [Cand, Cand];

type Kind = "M" | "D" | "m" | "hd" | "o";
const kindOf = (q: Quality): Kind =>
  q === "7" || q === "7sus4" ? "D" : q === "m" || q === "m7" || q === "m6" || q === "mMaj7" ? "m" : q === "m7b5" ? "hd" : q === "dim7" ? "o" : "M";

const DEG_NAMES = ["1", "b2", "2", "b3", "3", "4", "b5", "5", "b6", "6", "b7", "7"];

interface Ctx {
  /** Semitones from the tonic to this chord's root. */
  deg: number;
  kind: Kind;
  beats: number;
  /** Semitones from the tonic to the next chord's root (the first chord again at the end). */
  next: number;
}

type Recipe = (c: Ctx) => Option[];

/** The dominant a fifth above a degree, as a step name: the V7 of the next chord. */
const fifthAbove = (deg: number) => DEG_NAMES[mod(deg + 7, 12)];
const canSplit = (c: Ctx) => c.beats >= 4 && c.beats % 2 === 0;

const RECIPES: Record<MoodId, Recipe> = {
  sad: ({ deg, kind }) => {
    if (deg === 0 && kind === "M") return [{ deg: "1", q: "m6" }, { deg: "1", q: "m" }, { deg: "6", q: "m7" }];
    if (deg === 0 && kind === "D") return [{ deg: "1", q: "m7" }];
    if (deg === 5 && kind === "M") return [{ deg: "4", q: "m6" }, { deg: "4", q: "m" }, { deg: "2", q: "m7b5" }];
    if (deg === 2) return [{ deg: "2", q: "m7b5" }];
    if (deg === 7 && kind === "D") return [{ deg: "5", q: "7", alt: ["b9"] }, { deg: "b6", q: "maj7" }];
    if (deg === 7 && kind === "M") return [{ deg: "5", q: "m7" }];
    if (deg === 4 && kind === "M") return [{ deg: "3", q: "m7" }];
    if (deg === 9 && kind === "M") return [{ deg: "6", q: "m7" }];
    return [];
  },
  dreamy: ({ deg, kind }) => {
    if (kind === "M" && deg === 0) return [{ deg: "1", q: "maj7", ext: ["9"] }, { deg: "1", q: "6", ext: ["9"] }, { deg: "1", q: "maj", ext: ["9"] }];
    if (kind === "M" && deg === 5) return [{ deg: "4", q: "maj7", ext: ["9"], alt: ["#11"] }, { deg: "4", q: "maj7", ext: ["9"] }, { deg: "4", q: "maj", ext: ["9"] }];
    if (kind === "M") return [{ deg: DEG_NAMES[deg], q: "maj7", ext: ["9"] }, { deg: DEG_NAMES[deg], q: "maj", ext: ["9"] }];
    if (kind === "D" && deg === 7) return [{ deg: "5", q: "7sus4", ext: ["9"] }, { deg: "5", q: "7", ext: ["9"] }];
    if (kind === "D") return [{ deg: DEG_NAMES[deg], q: "7", ext: ["9"] }, { deg: DEG_NAMES[deg], q: "7sus4" }];
    if (kind === "m") return [{ deg: DEG_NAMES[deg], q: "m7", ext: ["9"] }, { deg: DEG_NAMES[deg], q: "m7" }];
    return [];
  },
  spooky: ({ deg, kind }) => {
    if (deg === 0 && kind === "M") return [{ deg: "1", q: "mMaj7" }, { deg: "1", q: "m6" }, { deg: "3", q: "dim7" }];
    if (deg === 0 && kind === "D") return [{ deg: "1", q: "7", alt: ["b9"] }];
    if (deg === 5 && kind === "M") return [{ deg: "4", q: "m6" }, { deg: "4", q: "m" }, { deg: "#4", q: "dim7" }];
    if (deg === 7 && kind === "D") return [{ deg: "b2", q: "7", ext: ["9"] }, { deg: "5", q: "7", alt: ["b9"] }, { deg: "b2", q: "7" }];
    if (deg === 2 && kind === "D") return [{ deg: "b6", q: "7", alt: ["#11"] }, { deg: "2", q: "7", alt: ["b9"] }];
    if (deg === 2) return [{ deg: "2", q: "m7b5" }];
    if (deg === 9 && kind === "m") return [{ deg: "6", q: "mMaj7" }, { deg: "6", q: "m6" }];
    if (kind === "D") return [{ deg: DEG_NAMES[deg], q: "7", alt: ["b9"] }];
    return [];
  },
  jazz: (c) => {
    const { deg, kind } = c;
    const split = canSplit(c);
    // I with room to move: tonic, then the dominant of wherever the tune goes next
    if (deg === 0 && kind === "M") {
      const toNext: Cand = { deg: fifthAbove(c.next), q: "7", ext: ["9"] };
      return [
        ...(split && c.next !== 0 ? [[{ deg: "1", q: "maj7" }, toNext] as [Cand, Cand]] : []),
        { deg: "1", q: "maj7" },
        { deg: "1", q: "6" },
      ];
    }
    // I7 into IV: the ii–V of IV
    if (deg === 0 && kind === "D") return [...(split ? [[{ deg: "5", q: "m7" }, { deg: "1", q: "7", ext: ["9"] }] as [Cand, Cand]] : []), { deg: "1", q: "7", ext: ["9"] }];
    if (deg === 5 && kind === "M") return [...(split ? [[{ deg: "4", q: "maj7" }, { deg: "4", q: "m7" }] as [Cand, Cand]] : []), { deg: "4", q: "maj7" }, { deg: "4", q: "6" }];
    // V7: its ii first, then the 13th
    if (deg === 7 && kind === "D")
      return [...(split ? [[{ deg: "2", q: "m7" }, { deg: "5", q: "7", ext: ["13"] }] as [Cand, Cand]] : []), { deg: "5", q: "7", ext: ["13"] }, { deg: "b2", q: "7" }, { deg: "5", q: "7", ext: ["9"] }];
    // II7 (V of V): its own ii first
    if (deg === 2 && kind === "D") return [...(split ? [[{ deg: "6", q: "m7" }, { deg: "2", q: "7", ext: ["9"] }] as [Cand, Cand]] : []), { deg: "2", q: "7", ext: ["9"] }];
    if (kind === "D") return [{ deg: DEG_NAMES[deg], q: "7", ext: ["9"] }];
    if (kind === "m") return [{ deg: DEG_NAMES[deg], q: "m7", ext: ["9"] }, { deg: DEG_NAMES[deg], q: "m7" }];
    if (kind === "M") return [{ deg: DEG_NAMES[deg], q: "maj7" }];
    return [];
  },
  // major stays home, but the IV turns minor on its way back (the "iv" that makes Beatles ballads ache), and V comes in by the back door
  bittersweet: (c) => {
    const { deg, kind } = c;
    const split = canSplit(c);
    if (deg === 0 && kind === "M") return [{ deg: "1", q: "maj7" }, { deg: "1", q: "6" }, { deg: "1", q: "maj", ext: ["9"] }];
    if (deg === 0 && kind === "D") return [{ deg: "1", q: "7", alt: ["b9"] }];
    if (deg === 5 && kind === "M")
      return [...(split ? [[{ deg: "4", q: "maj7" }, { deg: "4", q: "m6" }] as [Cand, Cand]] : []), { deg: "4", q: "m6" }, { deg: "4", q: "m" }];
    if (deg === 7 && kind === "D") return [{ deg: "b7", q: "7", ext: ["9"] }, { deg: "5", q: "7", alt: ["b9"] }, { deg: "b6", q: "maj7" }];
    if (deg === 7 && kind === "M") return [{ deg: "b7", q: "maj" }];
    if (deg === 2 && kind === "D") return [{ deg: "2", q: "m7" }, { deg: "2", q: "m7b5" }];
    if (kind === "m") return [{ deg: DEG_NAMES[deg], q: "m7" }];
    return [];
  },
  // extended chords, and a step-wise slide down from IV (IVmaj9, iii m9, ii m11) instead of the plain resolution
  neosoul: (c) => {
    const { deg, kind } = c;
    const split = canSplit(c);
    if (deg === 0 && kind === "M")
      return [...(split && c.next !== 0 ? [[{ deg: "1", q: "maj7", ext: ["9"] }, { deg: "3", q: "m7", ext: ["9"] }] as [Cand, Cand]] : []), { deg: "1", q: "maj7", ext: ["9"] }, { deg: "1", q: "6", ext: ["9"] }];
    if (deg === 0 && kind === "D") return [{ deg: "1", q: "7", ext: ["9", "13"] }, { deg: "1", q: "7", ext: ["9"] }];
    if (deg === 5 && kind === "M")
      return [...(split ? [[{ deg: "4", q: "maj7", ext: ["9"] }, { deg: "3", q: "m7", ext: ["9"] }] as [Cand, Cand]] : []), { deg: "4", q: "maj7", ext: ["9"] }, { deg: "4", q: "6", ext: ["9"] }];
    // V as ii m11 (the sus sound without the root), then the altered 13th
    if (deg === 7 && kind === "D")
      return [
        ...(split ? [[{ deg: "2", q: "m7", ext: ["9", "11"] }, { deg: "5", q: "7", ext: ["13"], alt: ["b9"] }] as [Cand, Cand]] : []),
        { deg: "2", q: "m7", ext: ["9", "11"] },
        { deg: "5", q: "7", ext: ["13"] },
        { deg: "b2", q: "maj7" },
      ];
    if (kind === "D") return [{ deg: DEG_NAMES[deg], q: "7", ext: ["13"] }, { deg: DEG_NAMES[deg], q: "7", ext: ["9"] }];
    if (kind === "m") return [{ deg: DEG_NAMES[deg], q: "m7", ext: ["9", "11"] }, { deg: DEG_NAMES[deg], q: "m7", ext: ["9"] }, { deg: DEG_NAMES[deg], q: "m7" }];
    if (kind === "M") return [{ deg: DEG_NAMES[deg], q: "maj7", ext: ["9"] }, { deg: DEG_NAMES[deg], q: "maj7" }];
    return [];
  },
};

/** A melody note the check listens to: on a beat, or half a beat or longer. Quick passing notes are let through. */
const judged = (n: NoteEvent, bpb: number) => n.beats >= 0.5 || Number.isInteger(eventSpan(n, bpb)[0]);

function fits(tune: Tune, chord: Pick<ChordEvent, "root" | "quality" | "extensions" | "alterations">, start: number, end: number): boolean {
  const bpb = tune.meter[0];
  return melodyIn(tune, start, end)
    .filter((n) => judged(n, bpb))
    .every((n) => classifyNote(chord, n.pitch).verdict !== "avoid");
}

const build = (c: Cand, tonic: string, id: string, at: ChordEvent["at"], beats: number): ChordEvent => {
  const root = transpose(tonic, c.deg);
  const shape = { root, quality: c.q, extensions: c.ext ?? [], alterations: c.alt ?? [] };
  return { id, at, beats, ...shape, analysis: romanFor(shape, tonic) };
};

const sameChord = (a: ChordEvent, b: ChordEvent) => symbol(a) === symbol(b);

export interface MoodVersion {
  mood: MoodId;
  /** The tune with its chords swapped (same melody, same form, same id). */
  tune: Tune;
  /** Ids of the chords in `tune.harmony` that differ from the written chords. */
  changed: string[];
}

/**
 * The tune in a mood. Major-key tunes only: a minor-key tune (or a tune with no melody, which can't be
 * checked) comes back unchanged, with nothing marked as changed.
 */
export function moodVersion(tune: Tune, mood: MoodId): MoodVersion {
  if (tune.key.mode !== "major" || tune.melody.length === 0) return { mood, tune, changed: [] };
  const bpb = tune.meter[0];
  const tonic = tune.key.tonic;
  const written = sortedHarmony(tune);
  const out: ChordEvent[] = [];
  const changed: string[] = [];
  written.forEach((chord, i) => {
    const next = written[(i + 1) % written.length];
    const ctx: Ctx = {
      deg: mod(chroma(chord.root) - chroma(tonic), 12),
      kind: kindOf(chord.quality),
      beats: chord.beats,
      next: mod(chroma(next.root) - chroma(tonic), 12),
    };
    const [start, end] = eventSpan(chord, bpb);
    let chosen: ChordEvent[] | null = null;
    // a slash chord's bass is part of what it says: leave it alone
    for (const opt of chord.bass ? [] : RECIPES[mood](ctx)) {
      if (Array.isArray(opt)) {
        const half = chord.beats / 2;
        const mid = start + half;
        const a = build(opt[0], tonic, chord.id, chord.at, half);
        const midAt = { bar: Math.floor(mid / bpb) + 1, beat: mid - Math.floor(mid / bpb) * bpb + 1 };
        const b = build(opt[1], tonic, `${chord.id}m`, midAt, half);
        if (fits(tune, a, start, mid) && fits(tune, b, mid, end)) chosen = [a, b];
      } else {
        const a = build(opt, tonic, chord.id, chord.at, chord.beats);
        if (fits(tune, a, start, end)) chosen = [a];
      }
      if (chosen) break;
    }
    if (!chosen || (chosen.length === 1 && sameChord(chosen[0], chord))) {
      out.push(chord);
      return;
    }
    out.push(...chosen);
    changed.push(...chosen.filter((c, k) => k > 0 || !sameChord(c, chord)).map((c) => c.id));
  });
  return { mood, tune: { ...tune, harmony: out }, changed };
}

/** The moods that change at least one chord of this tune, in the order of `MOODS`. */
export const moodsFor = (tune: Tune): MoodId[] => MOODS.map((m) => m.id).filter((id) => moodVersion(tune, id).changed.length > 0);
