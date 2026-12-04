import { chordTones } from "../chords";
import { chordAtBeat, evaluateLineNote } from "../lineEval";
import type { ExtractedSeedMotif, MotifNoteInput, SeedNote } from "../motif";
import { chroma } from "../pitch";
import type { ChordEvent } from "../types";
import type { LickEnergy } from "../vocabulary";
import { clampRegister, nearestPitchWithPc, snapAvoidToScale } from "./pitch";

const MAX_STANDARD_NOTES = 8;
const MAX_DENSE_NOTES = 12;
const GAP_MULTIPLIER = 1.2;

/**
 * Extract the rhythmic and melodic core of the user's call phrase, computing:
 * - `density` (notes per bar) and `energy` ("dense" vs "sparse")
 * - `maxUserGapBeats` (`x`) and `maxAllowedGapBeats` (`1.2 * x`) so the Ghost never leaves
 *   consecutive empty space larger than `1.2x` of the user's own phrasing
 * - `correctedCount`: resolves any user `avoid` or `outside` clinkers onto the active chord's
 *   guide tones/chord tones so the Ghost Master models the corrected line back to the user.
 */
export function extractSeedMotif(
  notes: MotifNoteInput[],
  callStartBeat: number,
  callEndBeat: number,
  chords: ChordEvent[],
  bpb: number,
): ExtractedSeedMotif {
  const span = Math.max(1, callEndBeat - callStartBeat);
  const callBars = Math.max(1, span / Math.max(1, bpb));
  const inCall = notes
    .filter((n) => {
      const end = n.end ?? callEndBeat;
      return n.start < callEndBeat - 0.05 && end > callStartBeat + 0.05;
    })
    .sort((a, b) => a.start - b.start || b.midi - a.midi);

  const density = Number((inCall.length / callBars).toFixed(2));
  const isDense = density > 4;
  const isSparse = inCall.length > 0 && density <= 2;
  const energy: LickEnergy = isDense ? "dense" : "sparse";

  // Deduplicate simultaneous or rolled chord strikes (within 0.12 beats) to keep only the top melodic note
  // so playing multiple notes at the same time never piles up overlapping Ghost notes.
  const monophonic: MotifNoteInput[] = [];
  const dedupWindow = 0.12;
  for (const n of inCall) {
    const prev = monophonic[monophonic.length - 1];
    if (prev && Math.abs(n.start - prev.start) < dedupWindow) continue;
    monophonic.push(n);
  }

  // Recompute effective monophonic density (distinct melodic attacks per bar)
  const monoDensity = Number((monophonic.length / callBars).toFixed(2));
  const isMonoDense = monoDensity > 4;

  // Measure the user's maximum consecutive silent space `x` between notes in their phrase
  let maxUserGapBeats = 1.0;
  if (monophonic.length >= 2) {
    let largestInternalGap = 0;
    for (let i = 0; i < monophonic.length - 1; i++) {
      const curEnd = monophonic[i].end !== null ? Math.min(callEndBeat, monophonic[i].end!) : monophonic[i].start + 0.5;
      const gap = Math.max(0, monophonic[i + 1].start - curEnd);
      if (gap > largestInternalGap) largestInternalGap = gap;
    }
    // Floor at 0.45 beats so legato playing still allows natural breath articulation, cap at 2.0 beats
    maxUserGapBeats = Number(Math.max(0.45, Math.min(2.0, largestInternalGap || 0.65)).toFixed(2));
  } else if (monophonic.length === 1) {
    const n = monophonic[0];
    const dur = (n.end !== null ? Math.min(callEndBeat, n.end) : n.start + 1.0) - n.start;
    maxUserGapBeats = Number(Math.max(0.6, Math.min(1.8, Math.max(0.8, dur))).toFixed(2));
  }
  const maxAllowedGapBeats = Number((maxUserGapBeats * GAP_MULTIPLIER).toFixed(2));

  const maxNotes = isMonoDense ? MAX_DENSE_NOTES : MAX_STANDARD_NOTES;
  const picked = monophonic.slice(-maxNotes);
  if (picked.length > 0) {
    const firstOffset = Math.max(0, picked[0].start - callStartBeat);
    const timeScale = isMonoDense ? 0.75 : isSparse ? 1.2 : 1.0;
    const minStep = isMonoDense ? 0.25 : 0.3;
    let correctedCount = 0;
    let prevRelStart = -minStep;

    const baseSeed: SeedNote[] = [];
    for (let i = 0; i < picked.length; i++) {
      const n = picked[i];
      const rawShifted = Math.max(0, n.start - callStartBeat - firstOffset) * timeScale;
      const relStart = Math.max(prevRelStart + minStep, rawShifted);
      // Drop notes that would pile up past the end of the call window
      if (relStart >= span - 0.2) break;
      prevRelStart = relStart;

      const rawEnd = n.end !== null ? Math.min(callEndBeat, n.end) : callEndBeat;
      const nextRawShifted =
        i + 1 < picked.length
          ? Math.max(relStart + minStep, (picked[i + 1].start - callStartBeat - firstOffset) * timeScale)
          : span;
      const stepToNext = Math.max(minStep, nextRawShifted - relStart);
      const rawDur = (rawEnd - n.start) * timeScale;
      // When notes are rapid/dense (stepToNext <= 0.75 beats), use crisp detached articulation (72% of step, no legato!)
      const articulationRatio = stepToNext <= 0.75 ? 0.72 : 0.85;
      const minDur = stepToNext <= 0.75 ? 0.16 : isSparse ? 0.6 : 0.22;
      const maxDur = isMonoDense ? 0.5 : isSparse ? 1.8 : 1.4;
      const dur = Math.max(minDur, Math.min(maxDur, rawDur, stepToNext * articulationRatio));

      // Evaluate whether the user's note was harmonically off (`avoid` or `outside`) on the call chord
      const callAt = chordAtBeat(chords, n.start, bpb) ?? { chord: chords[0], next: chords[1] };
      const rawClamped = clampRegister(n.midi);
      const ev = evaluateLineNote(rawClamped, callAt.chord, callAt.next);
      let midi = rawClamped;
      let wasCorrected = false;
      if (ev.verdict === "avoid" || ev.verdict === "outside") {
        midi = snapAvoidToScale(rawClamped, callAt.chord, callAt.next, true);
        wasCorrected = midi !== rawClamped;
        if (wasCorrected) correctedCount++;
      }

      baseSeed.push({ relStart, dur, midi, wasCorrected });
    }

    const accuracy = Number(((picked.length - correctedCount) / picked.length).toFixed(2));

    return {
      seed: baseSeed,
      density: monoDensity,
      energy: isMonoDense ? "dense" : energy,
      maxUserGapBeats,
      maxAllowedGapBeats,
      correctedCount,
      accuracy,
    };
  }

  // Fallback seed when the user rests during the call: a 3-note swung motif over the call's first chord
  const firstChord = chordAtBeat(chords, callStartBeat, bpb)?.chord ?? chords[0];
  const tones = chordTones(firstChord);
  const rootMidi = clampRegister(60 + chroma(firstChord.root));
  const thirdMidi = tones[1] ? nearestPitchWithPc(rootMidi + 3, chroma(tones[1].note)) : rootMidi + 4;
  const fifthMidi = tones[2] ? nearestPitchWithPc(thirdMidi + 3, chroma(tones[2].note)) : rootMidi + 7;
  return {
    seed: [
      { relStart: 0, dur: 0.64, midi: rootMidi },
      { relStart: 2 / 3, dur: 0.64, midi: thirdMidi },
      { relStart: 1 + 2 / 3, dur: 0.95, midi: fifthMidi },
    ],
    density: 0,
    energy: "sparse",
    maxUserGapBeats: 1.0,
    maxAllowedGapBeats: 1.2,
    correctedCount: 0,
    accuracy: 1,
  };
}
