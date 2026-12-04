import { chordTones, guideTones } from "../chords";
import { evaluateLineNote } from "../lineEval";
import { chroma, mod } from "../pitch";
import { suggestScales } from "../scales";
import type { ChordEvent } from "../types";
import { voiceChord, type Voicing } from "../voicing";

const SOLO_LOW = 58; // Bb3
const SOLO_HIGH = 84; // C6

/** Fold a MIDI note into the playable right-hand solo register [SOLO_LOW, SOLO_HIGH]. */
export function clampRegister(midi: number): number {
  let m = midi;
  while (m < SOLO_LOW) m += 12;
  while (m > SOLO_HIGH) m -= 12;
  return m;
}

/** Find the MIDI pitch with pitch-class `targetPc` closest to `refMidi` within the solo register. */
export function nearestPitchWithPc(refMidi: number, targetPc: number): number {
  const base = clampRegister(refMidi);
  let best = base;
  let bestDist = Infinity;
  for (let m = SOLO_LOW; m <= SOLO_HIGH; m++) {
    if (mod(m, 12) !== mod(targetPc, 12)) continue;
    const dist = Math.abs(m - base);
    if (dist < bestDist) {
      bestDist = dist;
      best = m;
    }
  }
  return best;
}

/** Pick the primary guide-tone pitch class (3rd or 7th, fallback to root) of `chord` nearest `refMidi`. */
export function targetGuideToneMidi(chord: ChordEvent, refMidi: number): { midi: number; degree: string } {
  const gts = guideTones(chord);
  if (gts.length === 0) {
    return { midi: nearestPitchWithPc(refMidi, chroma(chord.root)), degree: "1" };
  }
  let best = { midi: nearestPitchWithPc(refMidi, chroma(gts[0].note)), degree: gts[0].degree };
  let bestDist = Math.abs(best.midi - clampRegister(refMidi));
  for (const g of gts) {
    const candidate = nearestPitchWithPc(refMidi, chroma(g.note));
    const dist = Math.abs(candidate - clampRegister(refMidi));
    if (dist < bestDist) {
      bestDist = dist;
      best = { midi: candidate, degree: g.degree };
    }
  }
  return best;
}

/** Next diatonic scale step above `targetMidi` over `chord` (1 or 2 semitones up). */
export function diatonicStepAbove(targetMidi: number, chord: ChordEvent, next?: ChordEvent): number {
  const scale = suggestScales(chord, next)[0];
  const pcs = scale ? scale.notes.map((n) => chroma(n)) : chordTones(chord).map((t) => chroma(t.note));
  for (let step = 1; step <= 3; step++) {
    if (pcs.includes(mod(targetMidi + step, 12))) return targetMidi + step;
  }
  return targetMidi + 2;
}

/**
 * Snap an avoid or outside pitch to the nearest guide tone (3rd/7th) or chord tone so the
 * Ghost Master corrects out-of-key user notes into idiomatic jazz harmony.
 */
export function snapAvoidToScale(midi: number, chord: ChordEvent, next?: ChordEvent, preferGuide = false): number {
  const ev = evaluateLineNote(midi, chord, next);
  if (!preferGuide && ev.verdict !== "avoid" && ev.verdict !== "outside") return midi;

  // First try snapping by 1–2 semitones directly onto a guide tone (3rd or 7th)
  const gts = new Set(guideTones(chord).map((g) => chroma(g.note)));
  for (const delta of [1, -1, 2, -2]) {
    if (gts.has(mod(midi + delta, 12))) return clampRegister(midi + delta);
  }

  // Next try any chord tone or non-avoid scale tone
  const scale = suggestScales(chord, next)[0];
  const allowed = new Set<number>([
    ...chordTones(chord).map((t) => chroma(t.note)),
    ...(scale ? scale.notes.filter((n) => !scale.avoid.includes(n)).map((n) => chroma(n)) : []),
  ]);
  for (const delta of [1, -1, 2, -2, 3, -3]) {
    if (allowed.has(mod(midi + delta, 12))) return clampRegister(midi + delta);
  }
  return clampRegister(midi);
}

/** Build a locked-hands block chord with `melodyMidi` as the top voice using `voiceChord`. */
export function harmonizeMelodyNote(
  melodyMidi: number,
  chord: ChordEvent,
  prevVoicing?: Voicing,
): { voicing: number[]; rawVoicing: Voicing } {
  const v = voiceChord(chord, prevVoicing);
  const top = clampRegister(melodyMidi);
  const lowerPcs = v.upper
    .map((m) => mod(m, 12))
    .filter((pc) => pc !== mod(top, 12));
  const closeBelow = lowerPcs
    .map((pc) => {
      const stepDown = mod(top - pc, 12) || 12;
      return top - stepDown;
    })
    .sort((a, b) => a - b);
  const full = [...new Set([v.bass, ...closeBelow, top])].sort((a, b) => a - b);
  return { voicing: full, rawVoicing: v };
}
