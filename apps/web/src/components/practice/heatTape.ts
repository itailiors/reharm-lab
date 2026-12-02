import {
  GHOST_PERSONALITIES,
  isOnBeat,
  isPassingTone,
  prettyNote,
  prettySymbol,
  type GhostNote,
  type GhostPersonality,
  type LineNoteEval,
} from "@reharm/theory-core";
import { VERDICT_MARK } from "../../design/verdictMarks";

/*
 * The improv heatmap's data, with no React and no drawing: the notes on the loop tape, how they
 * open and close, what a pass adds up to, and the Trading 2s/4s arithmetic. ImprovHeatmap.tsx
 * owns the state, the note bus and the playhead; these functions only compute.
 */

/** Passes kept on the tape (the current one solid, the two before fading). */
export const KEEP_PASSES = 3;

export interface HeatNote {
  id: number;
  midi: number;
  start: number;
  end: number | null;
  pass: number;
  chordSymbol: string;
  ev: LineNoteEval;
  /** A short off-beat avoid note: a passing tone, not a mistake. Set when the note ends (`closeNote`). */
  passing: boolean;
  /** Started within a quarter beat of a chord change, on a guide tone of the new chord. */
  landing: boolean;
}

export interface StoredGhostNote extends GhostNote {
  id: number;
  pass: number;
  personality: GhostPersonality;
  /** Optional link from the end of the user's call motif to the first note of the Ghost response. */
  callFrom?: { beat: number; midi: number };
}

/** A note of the player's call phrase, as the Ghost Master's `transformMotif` reads it. */
export interface CallNote {
  midi: number;
  start: number;
  end: number;
}

/** End a held note at `end`; only now can it be judged a passing tone. Every way a note closes goes through here. */
export const closeNote = (n: HeatNote, end: number): HeatNote => ({ ...n, end, passing: isPassingTone(n.ev, n.start, end) });

/**
 * A key went down: close a note still held on the same pitch, add the new one, and drop passes
 * older than the tape keeps.
 */
export function startNote(ns: readonly HeatNote[], note: HeatNote, beat: number): HeatNote[] {
  const closedPrev = ns.map((n) => (n.midi === note.midi && n.end === null ? closeNote(n, Math.max(n.start + 0.08, beat)) : n));
  return [...closedPrev, note].filter((n) => n.pass > note.pass - KEEP_PASSES);
}

/**
 * A key came up: close its held note at `beat`. With no beat (the band stopped) or one before the
 * note started (the loop wrapped), it gets a quarter beat, kept inside the loop. Returns `ns`
 * itself when nothing on that pitch was held.
 */
export function endNote(ns: HeatNote[], midi: number, beat: number | null, loopEnd: number): HeatNote[] {
  if (!ns.some((n) => n.midi === midi && n.end === null)) return ns;
  return ns.map((n) => {
    if (n.midi !== midi || n.end !== null) return n;
    return closeNote(n, beat === null || beat < n.start ? Math.min(loopEnd, n.start + 0.25) : Math.max(n.start + 0.08, beat));
  });
}

/** Stop: cap every held note at the stop beat (a quarter beat, inside the loop, when there's no usable one). */
export function capHeld(ns: readonly HeatNote[], stopBeat: number | null, loopEnd: number): HeatNote[] {
  return ns.map((n) => (n.end !== null ? n : closeNote(n, stopBeat !== null && stopBeat > n.start ? stopBeat : Math.min(loopEnd, n.start + 0.25))));
}

/** The pass's notes sounding between `from` and `to`, held ones cut at `to`: the call the Ghost Master answers. */
export function callPhrase(ns: readonly HeatNote[], pass: number, from: number, to: number): CallNote[] {
  return ns.filter((n) => n.pass === pass && n.start < to && (n.end ?? to) > from).map((n) => ({ midi: n.midi, start: n.start, end: n.end ?? to }));
}

/**
 * Which phrase of the trade `beat` falls in, counted across choruses: `chorus × span + (beat −
 * loopStart)`, in phrases. Odd phrases are the Ghost's. On a 12-bar blues trading 4s, chorus 1 is
 * you, Ghost, you, and chorus 2 opens on phrase 3, the Ghost, so you never play 8 bars in a row.
 */
export function phraseIndex(chorus: number, span: number, beat: number, loopStart: number, phraseBeats: number): number {
  return Math.floor((chorus * span + Math.max(0, beat - loopStart)) / phraseBeats);
}

/** The trade span in bars, clamped so even a 2-bar loop splits into a 1-bar call and a 1-bar response. 0 = not trading. */
export const tradeSpanBars = (tradeBars: number, loopBars: number) => (tradeBars > 0 ? Math.max(1, Math.min(tradeBars, Math.floor(loopBars / 2) || 1)) : 0);

/**
 * When each Ghost note sounds, from the beat `now`: its delay in ms, and how long it lasts (a
 * little detached, and never running into the next note).
 */
export function ghostTimings(notes: readonly { start: number; end: number }[], now: number, tempo: number): { delayMs: number; durSec: number }[] {
  const spb = 60 / Math.max(40, tempo);
  return notes.map((gn, idx) => {
    const nextGn = notes[idx + 1];
    const delaySec = Math.max(0, (gn.start - now) * spb);
    const maxBeforeNextSec = nextGn ? Math.max(0.05, (nextGn.start - gn.start) * spb * 0.76) : Infinity;
    const durSec = Math.min(maxBeforeNextSec, Math.max(0.06, (gn.end - gn.start) * spb * 0.82));
    return { delayMs: Math.round(delaySec * 1000), durSec };
  });
}

/** The heatmap's numbers for a set of notes: shown under the tape, and saved per pass. */
export function summarise(notes: readonly HeatNote[]) {
  const total = notes.length || 1;
  const count = (v: LineNoteEval["verdict"]) => notes.filter((n) => n.ev.verdict === v).length;
  const pct = (v: LineNoteEval["verdict"]) => Math.round((count(v) / total) * 100);
  const strong = notes.filter((n) => isOnBeat(n.start));
  const strongCT = strong.filter((n) => n.ev.verdict === "chord-tone").length;
  return {
    n: notes.length,
    pct,
    strong: strong.length ? Math.round((strongCT / strong.length) * 100) : null,
    landings: notes.filter((n) => n.landing).length,
    realAvoid: notes.filter((n) => n.ev.verdict === "avoid" && !n.passing && n.end !== null).length,
  };
}

/** Why a note got its colour, in one line: "E = 3 over C7 · chord tone · guide-tone landing". */
export function explain(n: HeatNote) {
  return `${prettyNote(n.ev.name)} = ${prettyNote(n.ev.role)} over ${prettySymbol(n.chordSymbol)} · ${VERDICT_MARK[n.ev.verdict].label}${n.passing ? " (passing)" : ""}${n.ev.scale ? ` · scale: ${n.ev.scale}` : ""}${n.landing ? " · guide-tone landing" : ""}`;
}

export function explainGhost(n: StoredGhostNote) {
  const meta = GHOST_PERSONALITIES.find((p) => p.id === n.personality);
  return `👻 ${meta?.label ?? "Ghost Master"}${meta?.master ? ` (in the style of ${meta.master})` : ""}: ${prettyNote(n.ev.name)} = ${prettyNote(n.ev.role)} over ${prettySymbol(n.chordSymbol)} · ${n.tag}`;
}
