import { chordTones, guideTones, symbol, type ChordTone } from "./chords";
import { chroma, mod, prettyNote, prettySymbol, spellChroma } from "./pitch";
import type { ChordEvent, PitchName, TimePos } from "./types";
import { nearestMotion } from "./voiceLeading";

/*
 * The Hidden Line (docs/DESIGN.md): one inner voice threaded through a chart's changes, the way a
 * teacher pencils guide tones over a lead sheet. Pure and deterministic, so the dial redraws it
 * from the realized changes and a test can pin it down.
 *
 * The line starts on the first chord's 3rd (or 7th) and moves to the nearest guide tone of each
 * next chord (ties go down, as `nearestMotion` does). Over a reharm it is threaded the same way, but
 * on a chord the reharm leaves alone it rejoins the written line whenever that note is a step or
 * less away, so the "now" line and the L0 ghost part only where the reharm actually changes them.
 *
 * The third voice, the tenor, is a chromatic inner line: it may land on any chord tone or listed
 * tension but the root (the bass has that), so over the busy L3/L4 changes it creeps by holds and
 * half steps where the guide tones would jump; it rejoins the written tenor only a half step away.
 */

/** Which voice the line follows: a guide-tone line from the 3rd or the 7th, or the chromatic tenor. */
export type LineVoice = "3rd" | "7th" | "tenor";
export const LINE_VOICES: readonly LineVoice[] = ["3rd", "7th", "tenor"];

export interface LineStop {
  chordId: string;
  at: TimePos;
  beats: number;
  /** The chord as charted, pretty-printed ("G♭9"). */
  symbol: string;
  /** The line's note, spelled as the chord spells it ("Fb" over G♭9). */
  note: PitchName;
  /** Its role in the chord ("3", "b7", "6"…). */
  degree: string;
  /** Where it sits on the keys (a tenor register, F3–E5). */
  midi: number;
  /** Signed semitones from the previous stop, −6..6 (0 on the first stop, and on a held note). */
  semitones: number;
  /** Not on the written (L0) line: a reharm chord, or another note over a written chord. */
  changed: boolean;
}

export interface HiddenLine {
  /** The voice it follows. */
  voice: LineVoice;
  /** The line over the changes as shown (one stop per chord). */
  stops: LineStop[];
  /** The written line (L0) over the original changes. */
  base: LineStop[];
  /**
   * Runs of the written line where the shown line leaves it, each with one shared stop either side
   * where there is one (the dashed "before" ghost branches from the line there). Empty at L0.
   */
  ghost: LineStop[][];
}

/** Lowest / highest the line may sit before it is moved an octave (MIDI). */
const LOW = 53;
const HIGH = 76;
/** The first note goes in G3–F♯4. */
const START_LOW = 55;
/** A written chord's own note is taken back when it is this close (semitones). */
const REJOIN = 2;

const THIRDS = ["3", "b3", "4"];
const SEVENTHS = ["7", "b7", "bb7", "6"];
/** The tenor starts on the 5th (an inner voice under the guide tones), else the 3rd. */
const TENOR_START = ["5", "b5", "#5", ...THIRDS];

/**
 * The notes the line may land on over a chord. Guide-tone voices: its guide tones, or (a bare
 * triad) its chord tones. The tenor: every chord tone and listed tension (extensions and
 * alterations) except the root: the bass plays that, and a tenor that took it would shadow a
 * chromatic bass line in octaves (A♭9 → Gm7 → G♭13 would pull it down root by root).
 */
export function lineTargets(c: ChordEvent, voice: LineVoice = "3rd"): ChordTone[] {
  if (voice === "tenor") {
    const all = chordTones(c);
    const inner = all.filter((t) => chroma(t.note) !== chroma(c.root));
    return inner.length > 0 ? inner : all;
  }
  const g = guideTones(c);
  return g.length > 0 ? g : chordTones(c);
}

/** Signed nearest distance from one pitch class to another, −5..6 (a tritone goes down, as nearestMotion). */
function nearest(from: string, to: string): number {
  let d = mod(chroma(to) - chroma(from), 12);
  if (d > 6) d -= 12;
  if (d === 6) d = -6;
  return d;
}

function inRange(midi: number): number {
  if (midi < LOW) return midi + 12;
  if (midi > HIGH) return midi - 12;
  return midi;
}

/**
 * Thread the line through `chords` (sorted). `rejoin` maps a chord id to the written line's note
 * over that chord: a guide-tone line takes it whenever it is within a whole step; the tenor only
 * when it is as near as its nearest move (so the tenor always moves by nearest motion, and holds
 * or half steps win over going back).
 */
export function threadLine(chords: ChordEvent[], voice: LineVoice = "3rd", rejoin?: ReadonlyMap<string, LineStop>): LineStop[] {
  const out: LineStop[] = [];
  const pool = voice === "3rd" ? THIRDS : voice === "7th" ? SEVENTHS : TENOR_START;
  for (const c of chords) {
    const targets = lineTargets(c, voice);
    const prev = out[out.length - 1];
    let tone: ChordTone;
    let semitones = 0;
    let midi: number;
    const written = rejoin?.get(c.id);
    if (!prev) {
      tone =
        (written && targets.find((t) => t.note === written.note)) ??
        pool.map((d) => targets.find((t) => t.degree === d)).find((t): t is ChordTone => !!t) ??
        targets[0];
      midi = written && written.note === tone.note ? written.midi : START_LOW + mod(chroma(tone.note) - START_LOW, 12);
    } else {
      const back = written ? targets.find((t) => chroma(t.note) === chroma(written.note)) : undefined;
      const m = nearestMotion(prev.note, targets);
      const reach = voice === "tenor" ? Math.abs(m.semitones) : REJOIN;
      if (back && Math.abs(nearest(prev.note, back.note)) <= reach) {
        tone = back;
        semitones = nearest(prev.note, back.note);
      } else {
        tone = { note: m.to, degree: m.toDegree };
        semitones = m.semitones;
      }
      midi = inRange(prev.midi + semitones);
    }
    out.push({
      chordId: c.id,
      at: c.at,
      beats: c.beats,
      symbol: prettySymbol(symbol(c)),
      note: tone.note,
      degree: tone.degree,
      midi,
      semitones,
      changed: false,
    });
  }
  return out;
}

/**
 * The line for the changes as shown (`shown`: the realized reharm at the dial's level, or the
 * original), the written line it is drawn over, and where the two part.
 */
export function hiddenLine(original: ChordEvent[], shown: ChordEvent[], voice: LineVoice = "3rd"): HiddenLine {
  const base = threadLine(original, voice);
  const byChord = new Map(base.map((s) => [s.chordId, s]));
  const stops = threadLine(shown, voice, byChord).map((s) => {
    const w = byChord.get(s.chordId);
    return { ...s, changed: !w || chroma(w.note) !== chroma(s.note) };
  });
  const now = new Map(stops.map((s) => [s.chordId, s]));
  const off = base.map((s) => {
    const n = now.get(s.chordId);
    return !n || chroma(n.note) !== chroma(s.note);
  });
  const ghost: LineStop[][] = [];
  for (let i = 0; i < base.length; i++) {
    if (!off[i]) continue;
    let j = i;
    while (j + 1 < base.length && off[j + 1]) j++;
    ghost.push(base.slice(Math.max(0, i - 1), Math.min(base.length, j + 2)));
    i = j;
  }
  return { voice, stops, base, ghost: ghost.map((run) => run.map((s) => ({ ...s, changed: true }))) };
}

/** The stops where the line takes a new note (the first, and every one that isn't held): what you play. */
export function lineSteps(stops: LineStop[]): number[] {
  return stops.flatMap((s, i) => (i === 0 || s.semitones !== 0 ? [i] : []));
}

const INTERVAL_WORDS = ["", "a half step", "a whole step", "a minor 3rd", "a major 3rd", "a 4th", "a tritone"];

const DEGREE_WORDS: Record<string, string> = {
  "3": "3rd",
  b3: "♭3rd",
  "4": "sus 4th",
  "7": "7th",
  b7: "♭7th",
  bb7: "°7th",
  "6": "6th",
  "1": "root",
  "5": "5th",
  b5: "♭5th",
  "#5": "♯5th",
  // tensions: only the tenor lands on these
  "9": "9th",
  b9: "♭9th",
  "#9": "♯9th",
  "11": "11th",
  "#11": "♯11th",
  "13": "13th",
  b13: "♭13th",
};
const roleWord = (d: string) => DEGREE_WORDS[d] ?? prettyNote(d);

/** How the plain sentence opens, per voice. */
const SENTENCE_OPENER: Record<LineVoice, string> = {
  "3rd": "One note glides through the changes",
  "7th": "One note glides through the changes",
  tenor: "The tenor creeps through the changes",
};

/** A move in words: "step down a half step to E on Cmaj7" (the tenor slides its half steps). */
function moveWords(s: LineStop, voice: LineVoice): string {
  const dir = s.semitones > 0 ? "up" : "down";
  const size = Math.abs(s.semitones);
  const verb = size === 1 && voice === "tenor" ? "slide" : size <= 2 ? "step" : "move";
  return `${verb} ${dir} ${INTERVAL_WORDS[size]} to ${prettyNote(s.note)} on ${s.symbol}`;
}

/**
 * The plain idea, in one sentence (DESIGN.md §6.5): what the line does where the reharm first
 * changes it (or from the top, on the written changes). No percentages, no jargon beyond "step".
 * The tenor's runs of half steps the same way are told as one move ("creep down in half steps").
 */
export function lineSentence(line: HiddenLine, maxMoves = 3): string {
  const { stops } = line;
  const { voice } = line;
  if (stops.length === 0) return "";
  const first = stops.findIndex((s) => s.changed);
  const from = first <= 0 ? 0 : first - 1;
  const parts: string[] = [];
  let i = from;
  parts.push(`start on ${prettyNote(stops[i].note)} over ${stops[i].symbol}`);
  i++;
  while (i < stops.length && parts.length <= maxMoves) {
    const s = stops[i];
    if (s.semitones === 0) {
      let j = i;
      while (j + 1 < stops.length && stops[j + 1].semitones === 0) j++;
      parts.push(`hold it across ${stops.slice(i, j + 1).map((x) => x.symbol).join(" and ")}`);
      i = j + 1;
      continue;
    }
    if (voice === "tenor" && Math.abs(s.semitones) === 1) {
      let j = i;
      while (j + 1 < stops.length && stops[j + 1].semitones === s.semitones) j++;
      if (j > i) {
        const run = stops.slice(i, j + 1);
        const notes = run.map((x) => prettyNote(x.note));
        const over = run.map((x) => x.symbol);
        const list = (xs: string[]) => `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
        parts.push(`creep ${s.semitones > 0 ? "up" : "down"} in half steps through ${list(notes)} (over ${list(over)})`);
        i = j + 1;
        continue;
      }
    }
    parts.push(moveWords(s, voice));
    i++;
  }
  return `${SENTENCE_OPENER[voice]}: ${parts.join(", then ")}.`;
}

/**
 * The expert layer: each new note's role in its chord ("B♭ ♭7th of C7 → A 3rd of F6 …"). For the
 * tenor each arrival also says how it got there ("½ down", "held", "1 up"), since the motion is
 * the point of that line.
 */
export function lineRoles(stops: LineStop[], from = 0, count = 5, voice: LineVoice = "3rd"): string[] {
  const how = (s: LineStop, i: number) => {
    if (voice !== "tenor" || i === 0) return "";
    const size = Math.abs(s.semitones);
    return `, ${size === 1 ? "½ step" : INTERVAL_WORDS[size].replace(/^an? /, "")} ${s.semitones > 0 ? "up" : "down"}`;
  };
  return lineSteps(stops)
    .filter((i) => i >= from)
    .slice(0, count)
    .map((i) => `${prettyNote(stops[i].note)} (${roleWord(stops[i].degree)} of ${stops[i].symbol}${how(stops[i], i)})`);
}

// ── "Now you play it": the check, one new note at a time (pitch class, any octave) ──

export interface LineCheck {
  /** Index into `lineSteps(stops)` of the note to play next. */
  step: number;
  /** Per stop index: the note was found, and the first wrong note played there (if any). */
  marks: Record<number, { right: boolean; slip?: PitchName }>;
  done: boolean;
}

export const startLineCheck = (): LineCheck => ({ step: 0, marks: {}, done: false });

/**
 * One note played (MIDI number). The right pitch class ticks the stop and moves on; a wrong one is
 * circled (the first slip at a stop is kept) and the step waits for the right note. Pure: the same
 * notes give the same marks. Works the same for every voice: it asks for the line's new notes
 * (`lineSteps`), so a tenor's held notes are not played again and each half step is its own step.
 */
export function checkLineNote(stops: LineStop[], state: LineCheck, midi: number): LineCheck {
  const steps = lineSteps(stops);
  if (state.done || state.step >= steps.length) return { ...state, done: true };
  const at = steps[state.step];
  const want = stops[at];
  const mark = state.marks[at] ?? { right: false };
  if (mod(midi, 12) === chroma(want.note)) {
    const next = state.step + 1;
    return { step: next, marks: { ...state.marks, [at]: { ...mark, right: true } }, done: next >= steps.length };
  }
  return { ...state, marks: { ...state.marks, [at]: { ...mark, slip: mark.slip ?? spellChroma(midi) } } };
}

/** Every note of the line played with no slip. */
export const lineClean = (state: LineCheck) => state.done && Object.values(state.marks).every((m) => !m.slip);

/**
 * The red-pen readout (DESIGN.md §7): the musical outcome and the next step, never a percentage.
 * On the tenor a slip also says which way the line moves from the note before ("it slides a half
 * step down from G"), since the motion is what that line teaches.
 */
export function lineCheckReadout(stops: LineStop[], state: LineCheck, voice: LineVoice = "3rd"): string {
  const steps = lineSteps(stops);
  if (steps.length === 0) return "";
  const slipAt = steps.find((i) => state.marks[i]?.slip);
  if (state.done) {
    if (slipAt === undefined) return voice === "tenor" ? "Clean: every note of the tenor line landed on the change." : "Clean: every guide tone landed on the change.";
    const s = stops[slipAt];
    return `Bar ${s.at.bar} slipped: you played ${prettyNote(state.marks[slipAt]!.slip!)} over ${s.symbol}. The line has ${prettyNote(s.note)} there.`;
  }
  const at = steps[state.step];
  const s = stops[at];
  const slip = state.marks[at]?.slip;
  if (slip) {
    const role = `Not ${prettyNote(slip)}: over ${s.symbol} (bar ${s.at.bar}) the line is on the chord's ${roleWord(s.degree)}`;
    if (voice !== "tenor" || at === 0) return `${role}.`;
    const size = Math.abs(s.semitones);
    const by = size === 1 ? "slides a half step" : `moves ${INTERVAL_WORDS[size]}`;
    return `${role}: it ${by} ${s.semitones > 0 ? "up" : "down"} from ${prettyNote(stops[at - 1].note)}.`;
  }
  return state.step === 0 ? `Voice dropped: play the line on your keys, starting over ${s.symbol}.` : `Next: the note over ${s.symbol} (bar ${s.at.bar}).`;
}
