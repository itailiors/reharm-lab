/**
 * Name the chord a pianist is holding, from MIDI notes alone (no tune, no key): the live chord
 * symbol of the Hands cam overlay. Every reading is a `matchChord` hit, so a strike is named only
 * when it spells a chord the Harmony Catcher would accept; ties go to the reading whose root is
 * in the bass, then to the one with the fewest tensions.
 */
import { chordTones, symbol } from "./chords";
import { matchChord } from "./harmonyCatcher";
import { chroma, mod, spellChroma } from "./pitch";
import type { Quality } from "./types";

export interface NamedChord {
  root: string;
  quality: Quality;
  extensions: string[];
  alterations: string[];
  /** Plain-text symbol, e.g. "G13(b9)"; `prettySymbol` makes it typographic. */
  symbol: string;
  /** Pitch class (0–11) of every played note → its degree from the root ("1", "b7", "b9", "13"…). */
  degrees: Record<number, string>;
}

/** Tried in this order; earlier wins a tie (a 7th chord before the triad it contains). */
const QUALITY_ORDER: Quality[] = ["7", "m7", "maj7", "m7b5", "dim7", "6", "m6", "mMaj7", "7sus4", "maj", "m", "aug", "maj7#5"];

/** Semitones above the root → the tension's name. */
const TENSION_NAME: Record<number, string> = { 1: "b9", 2: "9", 3: "#9", 5: "11", 6: "#11", 8: "b13", 9: "13" };
const ALTERED = new Set(["b9", "#9", "#11", "b13"]);

/** The chord these notes spell, or null (fewer than 3 pitch classes, or no chord fits). */
export function nameChord(midis: readonly number[]): NamedChord | null {
  const pcs = [...new Set(midis.map((m) => mod(m, 12)))];
  if (pcs.length < 3) return null;

  let best = null as { score: number; named: NamedChord } | null;
  for (let pc = 0; pc < 12; pc++) {
    const root = spellChroma(pc);
    for (const [qi, quality] of QUALITY_ORDER.entries()) {
      const shape = { root, quality, extensions: [] as string[], alterations: [] as string[] };
      const m = matchChord(midis, shape);
      if (!m.ok) continue;
      const degrees: Record<number, string> = {};
      for (const t of chordTones(shape)) degrees[chroma(t.note)] = t.degree;
      const tensions: string[] = [];
      for (const p of pcs) {
        if (degrees[p]) continue;
        const name = TENSION_NAME[mod(p - pc, 12)] ?? "?";
        degrees[p] = name;
        tensions.push(name);
      }
      const score = (m.lowestIsRoot ? 100 : 0) + (m.rootPresent ? 20 : 0) - 4 * tensions.length - qi * 0.1;
      if (best && best.score >= score) continue;
      const named = {
        root,
        quality,
        extensions: tensions.filter((t) => !ALTERED.has(t) && t !== "?"),
        alterations: tensions.filter((t) => ALTERED.has(t)),
      };
      best = { score, named: { ...named, symbol: symbol(named), degrees } };
    }
  }
  return best?.named ?? null;
}
