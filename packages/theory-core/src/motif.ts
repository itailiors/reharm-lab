import { guideTones, symbol } from "./chords";
import { chordAtBeat, evaluateLineNote, type LineNoteEval } from "./lineEval";
import { extractSeedMotif } from "./motif/extract";
import { clampRegister, diatonicStepAbove, harmonizeMelodyNote, nearestPitchWithPc, snapAvoidToScale, targetGuideToneMidi } from "./motif/pitch";
import { deoverlapEvents, enforceMaxSilenceGap, shapeDynamics, swingifyEvents, type RawEvent } from "./motif/swing";
import { chroma, mod, pitchClass, prettyNote, prettySymbol } from "./pitch";
import { melodyIn } from "./time";
import type { ChordEvent, Tune } from "./types";
import {
  selectLyricalMelodyLick,
  selectVocabularyLick,
  snapLickPitchToChord,
  type GhostLick,
  type LickEnergy,
} from "./vocabulary";
import type { Voicing } from "./voicing";

export { extractSeedMotif } from "./motif/extract";
export { deoverlapEvents, shapeDynamics, swingifyEvents, type RawEvent } from "./motif/swing";

/**
 * Deterministic Call-and-Response Motif Transformer ("Trading Fours with a Ghost Master").
 * Combines six layers of jazz intelligence:
 * 1. Rhythmic Density Matching & Proportional Silence Cap (`maxGhostGap <= 1.2 * maxUserGap`)
 * 2. Harmonic Mentor Correction (hears user clinkers and plays the phrase back resolved to guide/chord tones)
 * 3. Swing & Charleston Groove Engine (`swingifyEvents` — pulls straight 8ths into the 2/3 swing pocket)
 * 4. Classic & Lyrical Vocabulary Bank (`vocabulary.ts` — Bird, Trane, Brownie, Red Garland, Chet Baker, Stan Getz, Bill Evans, Miles)
 * 5. Deterministic Pacing Engine (`getGhostPacing` — rotates between "echo", "prompt", and "space")
 * 6. Dynamic Hairpin & Contour Shaping Engine (`shapeDynamics`)
 */

export type GhostPersonality = "side-slipper" | "bebop-encloser" | "block-harmonizer";
export type GhostPacing = "echo" | "prompt" | "space";
export type TradeSpan = 0 | 2 | 4;

export interface GhostPersonalityMeta {
  id: GhostPersonality;
  label: string;
  master: string;
  blurb: string;
}

export const GHOST_PERSONALITIES: readonly GhostPersonalityMeta[] = [
  {
    id: "side-slipper",
    label: "Side-Slipper",
    master: "Herbie / McCoy",
    blurb: "Planes your motif up a half-step before resolving into the target chord's guide tone.",
  },
  {
    id: "bebop-encloser",
    label: "Bebop Encloser",
    master: "Bud / Barry Harris",
    blurb: "Transposes your motif to a guide tone and wraps a diatonic-above / chromatic-below enclosure around the resolution.",
  },
  {
    id: "block-harmonizer",
    label: "Block Harmonizer",
    master: "Bill Evans / Shearing",
    blurb: "Locks your melody as the top voice of voiceChord() and answers in 4-way close block chords.",
  },
] as const;

export interface MotifNoteInput {
  midi: number;
  /** Absolute beat from the top of the form (0-based). */
  start: number;
  /** Absolute end beat (or null if still held when the call window ended). */
  end: number | null;
}

export interface SeedNote {
  relStart: number;
  dur: number;
  midi: number;
  /** True if the user's original note was `avoid` or `outside` and was harmonically corrected by the Ghost Mentor. */
  wasCorrected?: boolean;
}

export interface ExtractedSeedMotif {
  seed: SeedNote[];
  /** Notes per bar played by the user during the call window. */
  density: number;
  /** Matched energy tier (>4 notes/bar = "dense", otherwise "sparse"). */
  energy: LickEnergy;
  /** Maximum consecutive silence (in beats) between notes in the user's call phrase (`x`). */
  maxUserGapBeats: number;
  /** Maximum allowed consecutive silence in the Ghost's answer (`1.2 * x`). */
  maxAllowedGapBeats: number;
  /** Number of avoid/outside notes in the user's call that the Ghost Mentor resolved onto guide/chord tones. */
  correctedCount: number;
  /** Ratio (0..1) of harmonically strong notes (chord tones + sweet tensions) in the user's call. */
  accuracy: number;
}

export interface GhostNote {
  /** Primary melodic MIDI pitch (top voice for block-harmonizer). */
  midi: number;
  /** All MIDI pitches sounded on this event (1 note for single-line masters, 4–5 notes for block-harmonizer). */
  voicing: number[];
  /** Absolute start beat in the response window. */
  start: number;
  /** Absolute end beat in the response window. */
  end: number;
  /** Shaped MIDI velocity (0..1): ghosted enclosures (~0.48), standard (0.65), syncopated off-beats (~0.74), contour peak (0.86). */
  vel: number;
  /** Chord symbol sounding at `start`. */
  chordSymbol: string;
  /** Harmonic evaluation of `midi` against the underlying chord. */
  ev: LineNoteEval;
  /** True when the note resolves onto a guide tone (3rd or 7th). */
  landing: boolean;
  /** True for chromatic side-slip or enclosure approach tones. */
  enclosure: boolean;
  /** Musician-facing description of how this note was derived. */
  tag: string;
}

export interface GhostResponse {
  personality: GhostPersonality;
  pacing: GhostPacing;
  density: number;
  maxAllowedGapBeats: number;
  correctedCount: number;
  lick?: GhostLick;
  batonPass: boolean;
  callStartBeat: number;
  callEndBeat: number;
  respStartBeat: number;
  respEndBeat: number;
  notes: GhostNote[];
  summary: string;
}

export interface TransformMotifArgs {
  notes: MotifNoteInput[];
  personality: GhostPersonality;
  tune: Tune;
  chords: ChordEvent[];
  callStartBeat: number;
  callEndBeat: number;
  respStartBeat: number;
  respEndBeat: number;
  /** Continuous phrase index across chorus boundaries; drives `getGhostPacing()` and vocabulary selection. */
  continuousPhraseIdx?: number;
}

const PACING_ROTATION: readonly GhostPacing[] = ["echo", "prompt", "space"] as const;

/**
 * Deterministic Pacing Engine: rotates through the three conversational modes based on
 * `continuousPhraseIdx`. Because `gcd(2, 3) === 1`, this visits every mode ("echo", "prompt",
 * "space") both when indexed sequentially (0, 1, 2) and when called on odd Ghost turns (1, 3, 5).
 */
export function getGhostPacing(continuousPhraseIdx: number): GhostPacing {
  return PACING_ROTATION[mod(Math.floor(continuousPhraseIdx), PACING_ROTATION.length)];
}

/**
 * Apply the Ghost Master's personality transformation (`side-slipper`, `bebop-encloser`, or
 * `block-harmonizer`) to `seed` within `[winStartBeat, winEndBeat)`.
 * When `mentorCorrectionMode` is true (user played avoid/outside notes), prioritizes playing
 * the user's contour harmonically corrected onto clean chord/guide tones instead of side-slipping.
 */
function buildPersonalityEvents(
  seed: SeedNote[],
  personality: GhostPersonality,
  tune: Tune,
  chords: ChordEvent[],
  winStartBeat: number,
  winEndBeat: number,
  mentorCorrectionMode = false,
): { events: RawEvent[]; targetGuide: { midi: number; degree: string }; resChord: ChordEvent; resNext?: ChordEvent } {
  const bpb = tune.meter[0];
  const winSpan = Math.max(0.75, winEndBeat - winStartBeat);
  const lastSeed = seed[seed.length - 1];
  const maxRelEnd = Math.max(0.5, lastSeed.relStart + lastSeed.dur);
  const fitScale = maxRelEnd > winSpan ? winSpan / maxRelEnd : 1;

  const scaledSeed: SeedNote[] = seed.map((n) => ({
    relStart: n.relStart * fitScale,
    dur: Math.max(0.22, n.dur * fitScale),
    midi: n.midi,
    wasCorrected: n.wasCorrected,
  }));

  const scaledLast = scaledSeed[scaledSeed.length - 1];
  const resBeat = Math.min(winEndBeat - 0.2, winStartBeat + scaledLast.relStart);
  const resAt =
    chordAtBeat(chords, resBeat, bpb) ??
    chordAtBeat(chords, winStartBeat, bpb) ?? { chord: chords[0], next: chords[1] };
  const targetGuide = targetGuideToneMidi(resAt.chord, scaledLast.midi);
  const baseShift = targetGuide.midi - scaledLast.midi;
  const rawEvents: RawEvent[] = [];

  if (personality === "side-slipper" && !mentorCorrectionMode) {
    if (scaledSeed.length === 1) {
      const s = winStartBeat + scaledSeed[0].relStart;
      const slipStart = Math.max(winStartBeat, s);
      const resStart = Math.min(winEndBeat - 0.35, slipStart + Math.min(2 / 3, winSpan * 0.4));
      rawEvents.push(
        {
          midi: clampRegister(targetGuide.midi + 1),
          start: slipStart,
          end: resStart,
          vel: 0.5,
          enclosure: true,
          tag: "Side-slip +½ step cell",
        },
        {
          midi: targetGuide.midi,
          start: resStart,
          end: Math.min(winEndBeat, resStart + Math.max(0.55, scaledSeed[0].dur)),
          vel: 0.72,
          enclosure: false,
          tag: `Guide-tone resolution (${prettyNote(targetGuide.degree)})`,
        },
      );
    } else {
      scaledSeed.forEach((n, idx) => {
        const isLast = idx === scaledSeed.length - 1;
        const start = winStartBeat + Math.min(winSpan - 0.2, n.relStart);
        const end = Math.min(winEndBeat, start + n.dur);
        const transposed = clampRegister(n.midi + baseShift);
        const midi = isLast ? targetGuide.midi : clampRegister(transposed + 1);
        rawEvents.push({
          midi,
          start,
          end,
          vel: isLast ? 0.72 : 0.52,
          enclosure: !isLast,
          tag: isLast ? `Resolved side-slip → ${prettyNote(targetGuide.degree)}` : "Planed +½ step (side-slip)",
        });
      });
    }
  } else if (personality === "bebop-encloser" || (personality === "side-slipper" && mentorCorrectionMode)) {
    const stepDur = tune.feel === "swing" || tune.feel === "waltz" ? 1 / 3 : 0.5;
    const targetStart = Math.min(
      winEndBeat - 0.3,
      Math.max(winStartBeat + stepDur * 2, winStartBeat + scaledLast.relStart),
    );
    const encStart1 = targetStart - stepDur * 2;
    const encStart2 = targetStart - stepDur;

    for (let i = 0; i < scaledSeed.length - 1; i++) {
      const n = scaledSeed[i];
      const start = winStartBeat + n.relStart;
      if (start >= encStart1 - 0.05) continue;
      const end = Math.min(encStart1, start + n.dur);
      if (end - start < 0.14) continue;
      const at = chordAtBeat(chords, start, bpb) ?? resAt;
      const rawTransposed = clampRegister(n.midi + baseShift);
      const cleanMidi = snapAvoidToScale(rawTransposed, at.chord, at.next, !!n.wasCorrected || mentorCorrectionMode);
      rawEvents.push({
        midi: cleanMidi,
        start,
        end,
        vel: 0.65,
        enclosure: false,
        tag: n.wasCorrected ? "Mentor correction: resolved clinker to chord/guide tone" : "Transposed motif stem",
      });
    }

    const aboveMidi = clampRegister(diatonicStepAbove(targetGuide.midi, resAt.chord, resAt.next));
    const belowMidi = targetGuide.midi - 1;
    rawEvents.push(
      {
        midi: aboveMidi,
        start: encStart1,
        end: encStart2,
        vel: 0.5,
        enclosure: true,
        tag: "Enclosure: diatonic step above",
      },
      {
        midi: belowMidi,
        start: encStart2,
        end: targetStart,
        vel: 0.52,
        enclosure: true,
        tag: "Enclosure: chromatic half-step below",
      },
      {
        midi: targetGuide.midi,
        start: targetStart,
        end: Math.min(winEndBeat, targetStart + Math.max(0.55, scaledLast.dur)),
        vel: 0.74,
        enclosure: false,
        tag: mentorCorrectionMode
          ? `Mentor guide-tone resolution (${prettyNote(targetGuide.degree)})`
          : `Enclosed guide-tone landing (${prettyNote(targetGuide.degree)})`,
      },
    );
  } else {
    let prevVoicing: Voicing | undefined;
    scaledSeed.forEach((n, idx) => {
      const isLast = idx === scaledSeed.length - 1;
      const start = winStartBeat + Math.min(winSpan - 0.2, n.relStart);
      const end = Math.min(winEndBeat, start + n.dur);
      const at = chordAtBeat(chords, start, bpb) ?? resAt;
      const rawMidi = isLast ? targetGuide.midi : clampRegister(n.midi + baseShift);
      const topMidi = snapAvoidToScale(rawMidi, at.chord, at.next, !!n.wasCorrected || mentorCorrectionMode);
      const { voicing, rawVoicing } = harmonizeMelodyNote(topMidi, at.chord, prevVoicing);
      prevVoicing = rawVoicing;
      rawEvents.push({
        midi: topMidi,
        voicing,
        start,
        end,
        vel: 0.66,
        enclosure: false,
        tag: n.wasCorrected
          ? `Mentor-corrected block chord (${voicing.length} voices)`
          : `Block-chord harmonization (${voicing.length} voices)`,
      });
    });
  }

  return { events: rawEvents, targetGuide, resChord: resAt.chord, resNext: resAt.next };
}

/**
 * Realize a `GhostLick` from `vocabulary.ts` over `[lickStartBeat, lickEndBeat)`, snapping
 * every note to the underlying chord changes sounding at that exact beat.
 */
function buildVocabularyEvents(
  lick: GhostLick,
  personality: GhostPersonality,
  chords: ChordEvent[],
  bpb: number,
  lickStartBeat: number,
  lickEndBeat: number,
  refMidi: number,
): RawEvent[] {
  const windowBeats = Math.max(1, lickEndBeat - lickStartBeat);
  const beatScale = windowBeats / Math.max(1, lick.spanBeats);
  const events: RawEvent[] = [];
  let prevVoicing: Voicing | undefined;

  for (const step of lick.steps) {
    const start = lickStartBeat + step.relBeat * beatScale;
    if (start >= lickEndBeat - 0.1) continue;
    const dur = Math.max(0.2, step.dur * beatScale);
    const end = Math.min(lickEndBeat, start + dur);
    const at =
      chordAtBeat(chords, start, bpb) ??
      chordAtBeat(chords, lickStartBeat, bpb) ?? { chord: chords[0], next: chords[1] };

    const rootPc = chroma(at.chord.root);
    const baseRootMidi = nearestPitchWithPc(refMidi, rootPc);
    const rawMidi = clampRegister(baseRootMidi + step.semitonesFromRoot);
    const snappedMidi = clampRegister(snapLickPitchToChord(rawMidi, !!step.enclosure, at.chord, at.next));

    let voicing: number[] | undefined;
    if (personality === "block-harmonizer") {
      const h = harmonizeMelodyNote(snappedMidi, at.chord, prevVoicing);
      voicing = h.voicing;
      prevVoicing = h.rawVoicing;
    }

    events.push({
      midi: snappedMidi,
      voicing,
      start,
      end,
      vel: step.vel ?? (step.enclosure ? 0.5 : 0.66),
      enclosure: !!step.enclosure,
      tag: `${lick.title} (in the style of ${lick.master}): ${step.role}`,
    });
  }

  return events;
}

/**
 * Transform a user's call phrase into a Ghost Master response over `[respStartBeat, respEndBeat)`.
 */
export function transformMotif(args: TransformMotifArgs): GhostResponse {
  const {
    notes,
    personality,
    tune,
    chords,
    callStartBeat,
    callEndBeat,
    respStartBeat,
    respEndBeat,
    continuousPhraseIdx = 0,
  } = args;
  const bpb = tune.meter[0];
  const respSpan = Math.max(1, respEndBeat - respStartBeat);
  const {
    seed,
    density,
    energy,
    maxAllowedGapBeats,
    correctedCount,
    accuracy,
  } = extractSeedMotif(notes, callStartBeat, callEndBeat, chords, bpb);

  const pacing = getGhostPacing(continuousPhraseIdx);
  // Mentor Correction Mode activates whenever the user played avoid/outside notes in their call
  const mentorCorrectionMode = correctedCount > 0 && accuracy < 0.85;
  // Slow-start / lyrical invitation activates when the user is just starting out or plays a very sparse opening
  const isSlowStart = notes.length <= 2 || density <= 1.5;

  let rawEvents: RawEvent[] = [];
  let targetGuide: { midi: number; degree: string };
  let resChord: ChordEvent;
  let resNext: ChordEvent | undefined;
  let quotedLick: GhostLick | undefined;

  if (pacing === "prompt") {
    // "Prompt" mode: transform (and harmonically correct if needed) the user's motif in the first half,
    // then offer either a singing lyrical melody (on slow starts) or a density-matched classic lick in the second half.
    const midBeat = respStartBeat + respSpan / 2;
    const firstHalf = buildPersonalityEvents(
      seed,
      personality,
      tune,
      chords,
      respStartBeat,
      midBeat,
      mentorCorrectionMode,
    );
    const midAt =
      chordAtBeat(chords, midBeat, bpb) ??
      chordAtBeat(chords, respStartBeat, bpb) ?? { chord: chords[0], next: chords[1] };
    quotedLick = isSlowStart
      ? selectLyricalMelodyLick(midAt.chord, continuousPhraseIdx)
      : selectVocabularyLick(midAt.chord, energy, continuousPhraseIdx);
    const secondHalf = buildVocabularyEvents(
      quotedLick,
      personality,
      chords,
      bpb,
      midBeat,
      respEndBeat,
      firstHalf.targetGuide.midi,
    );
    rawEvents = [...firstHalf.events, ...secondHalf];
    const endAt = chordAtBeat(chords, respEndBeat - 0.25, bpb) ?? midAt;
    resChord = endAt.chord;
    resNext = endAt.next;
    targetGuide = targetGuideToneMidi(
      resChord,
      secondHalf.length > 0 ? secondHalf[secondHalf.length - 1].midi : firstHalf.targetGuide.midi,
    );
  } else if (pacing === "space") {
    // "Vibe/Space" mode: on slow starts, play a singing lyrical melody with a dynamic swell;
    // otherwise play a distilled 2-note motif cell and let `enforceMaxSilenceGap` keep any silence <= 1.2x.
    if (isSlowStart) {
      const startAt = chordAtBeat(chords, respStartBeat, bpb) ?? { chord: chords[0], next: chords[1] };
      quotedLick = selectLyricalMelodyLick(startAt.chord, continuousPhraseIdx);
      rawEvents = buildVocabularyEvents(
        quotedLick,
        personality,
        chords,
        bpb,
        respStartBeat,
        respEndBeat,
        seed[0]?.midi ?? 67,
      );
      const endAt = chordAtBeat(chords, respEndBeat - 0.25, bpb) ?? startAt;
      resChord = endAt.chord;
      resNext = endAt.next;
      targetGuide = targetGuideToneMidi(
        resChord,
        rawEvents.length > 0 ? rawEvents[rawEvents.length - 1].midi : 67,
      );
    } else {
      const spaceEndBeat = respStartBeat + Math.max(1.5, respSpan * 0.55);
      const fragment = seed.slice(0, Math.min(3, seed.length)).map((n, idx) => ({
        relStart: idx === 0 ? 0 : Math.min(spaceEndBeat - respStartBeat - 0.6, Math.max(2 / 3, n.relStart * 1.15)),
        dur: Math.max(0.75, n.dur * 1.2),
        midi: n.midi,
        wasCorrected: n.wasCorrected,
      }));
      const built = buildPersonalityEvents(
        fragment,
        personality,
        tune,
        chords,
        respStartBeat,
        spaceEndBeat,
        mentorCorrectionMode,
      );
      rawEvents = built.events;
      targetGuide = built.targetGuide;
      resChord = built.resChord;
      resNext = built.resNext;
    }
  } else {
    // "Echo" mode: transform (or mentor-correct) the user's motif; if the user barely played (<=1 note),
    // follow their opening note with a singing lyrical melody so they get a memorable line to play with.
    if (notes.length <= 1) {
      const midBeat = respStartBeat + Math.min(2, respSpan * 0.35);
      const firstHalf = buildPersonalityEvents(
        seed.slice(0, 1),
        personality,
        tune,
        chords,
        respStartBeat,
        midBeat,
        mentorCorrectionMode,
      );
      const midAt =
        chordAtBeat(chords, midBeat, bpb) ??
        chordAtBeat(chords, respStartBeat, bpb) ?? { chord: chords[0], next: chords[1] };
      quotedLick = selectLyricalMelodyLick(midAt.chord, continuousPhraseIdx);
      const lyricalTail = buildVocabularyEvents(
        quotedLick,
        personality,
        chords,
        bpb,
        midBeat,
        respEndBeat,
        firstHalf.targetGuide.midi,
      );
      rawEvents = [...firstHalf.events, ...lyricalTail];
      const endAt = chordAtBeat(chords, respEndBeat - 0.25, bpb) ?? midAt;
      resChord = endAt.chord;
      resNext = endAt.next;
      targetGuide = targetGuideToneMidi(
        resChord,
        lyricalTail.length > 0 ? lyricalTail[lyricalTail.length - 1].midi : firstHalf.targetGuide.midi,
      );
    } else {
      const built = buildPersonalityEvents(
        seed,
        personality,
        tune,
        chords,
        respStartBeat,
        respEndBeat,
        mentorCorrectionMode,
      );
      rawEvents = built.events;
      targetGuide = built.targetGuide;
      resChord = built.resChord;
      resNext = built.resNext;
    }
  }

  // ── 1. Swing & Groove Quantization (pulls straight 8ths into the 2/3 swing pocket) ──
  const swungEvents = swingifyEvents(rawEvents, tune, respStartBeat, respEndBeat);

  // ── 2. Proportional Silence Cap (`maxGhostGap <= 1.2 * maxUserGap`) & Baton-Pass Turnaround ──
  const { events: gapCappedEvents, addedContinuation: batonPass } = enforceMaxSilenceGap(
    swungEvents,
    maxAllowedGapBeats,
    personality,
    tune,
    chords,
    respStartBeat,
    respEndBeat,
  );

  // ── 3. Strict Non-Overlapping / Non-Legato Articulation Pass ──
  const cleanEvents = deoverlapEvents(gapCappedEvents, respStartBeat, respEndBeat);

  // ── 4. Dynamic Hairpin & Contour Shaping Engine ──
  const shapedEvents = shapeDynamics(cleanEvents);

  const out: GhostNote[] = shapedEvents.map((e) => {
    const at =
      chordAtBeat(chords, e.start, bpb) ??
      chordAtBeat(chords, respStartBeat, bpb) ?? { chord: resChord, next: resNext };
    const mel = melodyIn(tune, e.start, e.end).map((n) => pitchClass(n.pitch));
    const ev = evaluateLineNote(e.midi, at.chord, at.next, mel);
    // Recognize resolved chromatic enclosures / side-slip approach notes so they aren't misread as random clinkers
    const adjustedEv: LineNoteEval =
      e.enclosure && (ev.verdict === "outside" || ev.verdict === "avoid")
        ? { ...ev, verdict: "tension", role: `${ev.role} (approach)` }
        : ev;
    const landing = guideTones(at.chord).some((g) => chroma(g.note) === mod(e.midi, 12));
    return {
      midi: e.midi,
      voicing: e.voicing ?? [e.midi],
      start: e.start,
      end: e.end,
      vel: e.vel,
      chordSymbol: symbol(at.chord),
      ev: adjustedEv,
      landing,
      enclosure: e.enclosure,
      tag: e.tag,
    };
  });

  const targetSym = prettySymbol(symbol(resChord));
  const targetNote = prettyNote(evaluateLineNote(targetGuide.midi, resChord, resNext).name);
  const densityTag = density > 4 ? `dense (${density}/bar)` : density > 0 ? `sparse (${density}/bar)` : "lyrical seed";
  const mentorPrefix =
    correctedCount > 0
      ? `🎓 Mentor corrected ${correctedCount} off-harmony note${correctedCount === 1 ? "" : "s"} in your call → `
      : notes.length >= 3 && accuracy === 1
        ? "🌟 Clean changes! "
        : "";
  const lickSuffix = quotedLick ? `, singing "${quotedLick.title}" (in the style of ${quotedLick.master})` : "";
  const batonSuffix = batonPass ? ` (gap capped ≤ ${maxAllowedGapBeats}b)` : "";

  const baseSummary =
    personality === "side-slipper" && !mentorCorrectionMode
      ? `Side-Slipper swung your ${seed.length}-note motif +½ step into ${targetNote} (${prettyNote(targetGuide.degree)} of ${targetSym})`
      : personality === "bebop-encloser" || mentorCorrectionMode
        ? `Bebop Encloser resolved your line into ${targetNote} (${prettyNote(targetGuide.degree)} of ${targetSym})`
        : `Block Harmonizer voiced your contour in 4-way close chords into ${targetSym}`;

  const summary = `[${pacing.toUpperCase()} · ${densityTag}] ${mentorPrefix}${baseSummary}${lickSuffix}${batonSuffix}.`;

  return {
    personality,
    pacing,
    density,
    maxAllowedGapBeats,
    correctedCount,
    lick: quotedLick,
    batonPass,
    callStartBeat,
    callEndBeat,
    respStartBeat,
    respEndBeat,
    notes: out,
    summary,
  };
}
