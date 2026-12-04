import { chordTones } from "../chords";
import { chordAtBeat } from "../lineEval";
import type { GhostPersonality } from "../motif";
import { chroma, mod, prettyNote } from "../pitch";
import type { ChordEvent, Tune } from "../types";
import type { Voicing } from "../voicing";
import {
  clampRegister,
  diatonicStepAbove,
  harmonizeMelodyNote,
  nearestPitchWithPc,
  snapAvoidToScale,
  targetGuideToneMidi,
} from "./pitch";

export interface RawEvent {
  midi: number;
  voicing?: number[];
  start: number;
  end: number;
  vel: number;
  enclosure: boolean;
  tag: string;
}

/**
 * Swing & Groove Quantizer:
 * - Pulls straight 8th off-beats (`0.42..0.58`) into the authentic `2/3` (`0.667`) triplet swing pocket.
 * - Syncopates consecutive flat downbeats with Charleston `"&"` anticipations so lines groove.
 * - Shapes long-short jazz articulation (legato downbeat into crisp accented offbeat).
 */
export function swingifyEvents(
  events: RawEvent[],
  tune: Tune,
  respStartBeat: number,
  respEndBeat: number,
): RawEvent[] {
  const swung = tune.feel === "swing" || tune.feel === "waltz";
  if (!swung || events.length === 0) return events;

  const sorted = [...events].sort((a, b) => a.start - b.start);
  let consecutiveDownbeats = 0;

  const swungStarts = sorted.map((e, idx) => {
    const whole = Math.floor(e.start + 1e-6);
    const frac = e.start - whole;
    let newStart = e.start;

    if (frac >= 0.42 && frac <= 0.58) {
      // Pull straight 8th-note offbeat into the 2/3 swing pocket
      newStart = whole + 2 / 3;
      consecutiveDownbeats = 0;
    } else if (frac < 0.1 || frac > 0.92) {
      consecutiveDownbeats++;
      // If 2+ notes in a row sit flat on the beat (after beat 0), push alternating notes onto the swung "&"
      if (idx > 0 && consecutiveDownbeats >= 2 && idx < sorted.length - 1) {
        const candidate = Math.round(e.start) - 1 / 3;
        const prevStart = sorted[idx - 1].start;
        if (candidate > prevStart + 0.25 && candidate >= respStartBeat) {
          newStart = candidate;
          consecutiveDownbeats = 0;
        } else if (Math.round(e.start) + 2 / 3 < sorted[idx + 1].start - 0.2) {
          newStart = Math.round(e.start) + 2 / 3;
          consecutiveDownbeats = 0;
        }
      }
    } else {
      consecutiveDownbeats = 0;
    }

    return {
      ...e,
      start: Number(Math.max(respStartBeat, Math.min(respEndBeat - 0.2, newStart)).toFixed(3)),
    };
  });

  // Re-adjust durations with crisp, non-overlapping articulation (no legato stretching on rapid notes)
  return swungStarts.map((e, idx) => {
    const nextStart = idx + 1 < swungStarts.length ? swungStarts[idx + 1].start : respEndBeat;
    const stepToNext = Math.max(0.2, nextStart - e.start);
    const rawDur = Math.max(0.16, e.end - e.start);
    const frac = mod(e.start, 1);
    const isSwungOffbeat = frac >= 0.58 && frac <= 0.75;
    // Never stretch short notes into legato; keep a clean articulation gap before the next attack
    const maxNonLegatoDur = stepToNext <= 0.75 ? stepToNext * 0.72 : stepToNext - 0.12;
    const targetDur = isSwungOffbeat ? Math.min(rawDur, 0.48, maxNonLegatoDur) : Math.min(rawDur, maxNonLegatoDur);
    const end = Number(Math.min(respEndBeat, e.start + Math.max(0.14, targetDur)).toFixed(3));
    return { ...e, end };
  });
}

/**
 * Guarantees strictly monophonic, non-overlapping Ghost Master events with crisp detached
 * articulation on rapid passages so simultaneous or fast notes never overlap or slur together.
 */
export function deoverlapEvents(
  events: RawEvent[],
  respStartBeat: number,
  respEndBeat: number,
): RawEvent[] {
  if (events.length === 0) return events;
  const sorted = [...events].sort((a, b) => a.start - b.start || b.midi - a.midi);

  // 1. Space out or deduplicate any events whose attack times collided within < 0.22 beats
  const spaced: RawEvent[] = [];
  const minAttackStep = 0.22;
  for (const e of sorted) {
    const prev = spaced[spaced.length - 1];
    if (prev && e.start - prev.start < minAttackStep) {
      const pushedStart = Number((prev.start + minAttackStep).toFixed(3));
      if (pushedStart >= respEndBeat - 0.18) continue;
      const dur = Math.max(0.15, e.end - e.start);
      spaced.push({
        ...e,
        start: pushedStart,
        end: Number(Math.min(respEndBeat, pushedStart + dur).toFixed(3)),
      });
    } else {
      spaced.push({ ...e });
    }
  }

  // 2. Enforce a crisp non-legato articulation gap before every subsequent attack
  return spaced.map((e, idx) => {
    const nextStart = idx + 1 < spaced.length ? spaced[idx + 1].start : respEndBeat;
    const step = nextStart - e.start;
    // Rapid notes (step <= 0.8 beats) get a 28% detached breath gap; longer notes get at least 0.12 beats separation
    const minGap = step <= 0.8 ? Math.max(0.07, step * 0.28) : 0.12;
    const maxEnd = Math.max(e.start + 0.12, nextStart - minGap);
    const end = Number(Math.min(respEndBeat, e.end, maxEnd).toFixed(3));
    return { ...e, end };
  });
}

/**
 * Enforce the `1.2x` Consecutive Silence Cap across `[respStartBeat, respEndBeat)`:
 * If any internal gap between Ghost notes or trailing gap before `respEndBeat` exceeds
 * `maxAllowedGap` (`1.2 * maxUserGapBeats`), bridges the gap with swung chord-tone/guide-tone
 * continuation phrases and a turnaround handoff so the Ghost never leaves dead air larger than `1.2x`.
 */
export function enforceMaxSilenceGap(
  events: RawEvent[],
  maxAllowedGap: number,
  personality: GhostPersonality,
  tune: Tune,
  chords: ChordEvent[],
  respStartBeat: number,
  respEndBeat: number,
): { events: RawEvent[]; addedContinuation: boolean } {
  if (events.length === 0) return { events, addedContinuation: false };
  const bpb = tune.meter[0];
  const swung = tune.feel === "swing" || tune.feel === "waltz";
  const offbeat = swung ? 2 / 3 : 0.5;
  const safeGap = Math.max(0.45, maxAllowedGap);

  const filled: RawEvent[] = [];
  let addedContinuation = false;
  let prevVoicing: Voicing | undefined;

  const makeBridgeNote = (startBeat: number, durBeats: number, refMidi: number, stepIdx: number, isFinal: boolean): RawEvent => {
    const at =
      chordAtBeat(chords, startBeat, bpb) ??
      chordAtBeat(chords, respStartBeat, bpb) ?? { chord: chords[0], next: chords[1] };
    const tones = chordTones(at.chord);
    const guide = targetGuideToneMidi(at.chord, refMidi);

    let midi: number;
    let enclosure = false;
    let roleTag: string;

    if (isFinal) {
      midi = guide.midi;
      roleTag = `Swung baton-pass landing (${prettyNote(guide.degree)})`;
    } else if (stepIdx % 3 === 1) {
      // Swung chromatic/diatonic enclosure approaching the guide tone
      midi = stepIdx % 2 === 0 ? clampRegister(diatonicStepAbove(guide.midi, at.chord, at.next)) : guide.midi - 1;
      enclosure = true;
      roleTag = "Swung groove approach";
    } else {
      const tone = tones[stepIdx % Math.max(1, tones.length)];
      midi = tone ? nearestPitchWithPc(refMidi + (stepIdx % 2 === 0 ? 2 : -2), chroma(tone.note)) : guide.midi;
      midi = snapAvoidToScale(midi, at.chord, at.next);
      roleTag = `Swung groove continuation (${tone?.degree ?? "guide"})`;
    }

    let voicing: number[] | undefined;
    if (personality === "block-harmonizer") {
      const h = harmonizeMelodyNote(midi, at.chord, prevVoicing);
      voicing = h.voicing;
      prevVoicing = h.rawVoicing;
    }

    return {
      midi,
      voicing,
      start: Number(startBeat.toFixed(3)),
      end: Number(Math.min(respEndBeat, startBeat + durBeats).toFixed(3)),
      vel: enclosure ? 0.52 : 0.72,
      enclosure,
      tag: roleTag,
    };
  };

  // 1. Walk through internal gaps and bridge any silence > safeGap
  const sorted = [...events].sort((a, b) => a.start - b.start);
  let bridgeStep = 0;
  for (let i = 0; i < sorted.length; i++) {
    const cur = sorted[i];
    if (filled.length > 0) {
      const prev = filled[filled.length - 1];
      let gap = cur.start - prev.end;
      // First let the previous note ring a little longer if it was staccato
      if (gap > safeGap) {
        const stretchEnd = Math.min(cur.start - 0.15, prev.start + 1.4, prev.end + (gap - safeGap * 0.7));
        if (stretchEnd > prev.end) {
          prev.end = Number(stretchEnd.toFixed(3));
          gap = cur.start - prev.end;
        }
      }
      // If gap is still > safeGap, insert swung bridge notes
      while (cur.start - filled[filled.length - 1].end > safeGap + 0.05) {
        const last = filled[filled.length - 1];
        const rawNextStart = last.end + Math.min(safeGap * 0.65, 0.5);
        // Align to beat or swung "&" pocket
        const beatWhole = Math.floor(rawNextStart);
        const alignedStart =
          rawNextStart - beatWhole > 0.25 && rawNextStart - beatWhole < 0.75
            ? Math.max(last.end + 0.12, beatWhole + offbeat)
            : rawNextStart;
        if (alignedStart >= cur.start - 0.25) break;
        const dur = Math.min(0.85, cur.start - alignedStart - 0.08);
        filled.push(makeBridgeNote(alignedStart, Math.max(0.25, dur), last.midi, bridgeStep++, false));
        addedContinuation = true;
      }
    }
    filled.push({ ...cur });
  }

  // 2. Bridge any trailing silence [last.end, respEndBeat) that exceeds safeGap (1.2x)
  while (respEndBeat - filled[filled.length - 1].end > safeGap + 0.05) {
    const last = filled[filled.length - 1];
    const remaining = respEndBeat - last.end;
    //First allow the last note to sustain up to 1.35 beats if it was short
    if (last.end - last.start < 1.1 && remaining > safeGap) {
      const extended = Math.min(respEndBeat - safeGap * 0.8, last.start + 1.25);
      if (extended > last.end + 0.15) {
        last.end = Number(extended.toFixed(3));
        if (respEndBeat - last.end <= safeGap + 0.05) break;
      }
    }

    const gapHop = Math.min(safeGap * 0.7, 0.55);
    const rawStart = last.end + gapHop;
    const whole = Math.floor(rawStart);
    const frac = rawStart - whole;
    const snappedStart =
      frac > 0.2 && frac < 0.75 ? Math.max(last.end + 0.12, whole + offbeat) : Math.max(last.end + 0.15, rawStart);

    if (snappedStart >= respEndBeat - 0.22) break;
    const isFinal = respEndBeat - snappedStart <= safeGap + 0.75;
    const dur = isFinal ? Math.min(1.1, respEndBeat - snappedStart - 0.08) : Math.min(0.75, safeGap * 0.85);
    filled.push(makeBridgeNote(snappedStart, Math.max(0.25, dur), last.midi, bridgeStep++, isFinal));
    addedContinuation = true;
  }

  return { events: filled, addedContinuation };
}

/**
 * Dynamic Shaping Engine: calculates expressive, human-like MIDI velocities (`0.35..0.95`):
 * - Phrase Hairpin (`< >`): gentle entrance, warm mid-phrase swell, poised landing.
 * - Contour Accents: the highest pitch in the phrase gets a `0.85–0.88` peak accent.
 * - Ghost Notes: notes with `enclosure: true` (chromatic approaches) are ghosted (`0.48–0.53`).
 * - Swung Syncopation: notes landing on the swung `"&"` of the beat receive a `+0.08` groove bump.
 */
export function shapeDynamics(events: RawEvent[]): RawEvent[] {
  if (events.length === 0) return events;
  let peakMidi = -Infinity;
  for (const e of events) {
    if (e.midi > peakMidi) peakMidi = e.midi;
  }

  const n = events.length;
  return events.map((e, idx) => {
    const frac = mod(e.start, 1);
    const isOffbeat = frac >= 0.3 && frac <= 0.78;
    const isLast = idx === n - 1;
    // Subtle arch curve across the phrase (-0.04 at edges, +0.04 in the middle)
    const archPos = n > 2 ? Math.sin((idx / (n - 1)) * Math.PI) : 0.5;
    const archDelta = (archPos - 0.4) * 0.08;

    let vel: number;
    if (e.enclosure) {
      // Ghosted chromatic approach / enclosure note (0.45 - 0.55 range)
      vel = isOffbeat ? 0.53 : 0.48;
    } else if (e.midi === peakMidi) {
      // Contour peak accent
      vel = isOffbeat ? 0.88 : 0.85;
    } else {
      const base = e.vel && e.vel !== 0.65 ? e.vel : 0.65;
      vel = base + (isOffbeat ? 0.08 : 0) + archDelta + (isLast ? 0.02 : 0);
    }

    return {
      ...e,
      vel: Number(Math.max(0.35, Math.min(0.95, vel)).toFixed(2)),
    };
  });
}
