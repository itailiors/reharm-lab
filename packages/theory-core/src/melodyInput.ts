import { keySignature, midiOf } from "./pitch";
import { formBars } from "./time";
import type { NoteEvent, Tune } from "./types";

/*
 * Getting a melody into a chart: pure and deterministic, like the rest of the core.
 *
 * Two inputs end in the same NoteEvent[]:
 *   - a short text notation (`parseMelody` / `formatMelody`): the one the step-entry keyboard
 *     types into, and the one a player can type or paste;
 *   - a Standard MIDI File (`melodyFromMidi`): the top line of a track, quantized to a grid.
 *
 * Text notation, all in quarter-note beats:
 *     | E5:0.5 G5 A5:1.5 | r:2 C5:2 |
 *   note   letter, optional # or b, optional octave: `Bb4`, `f#`, `C`. No octave means the
 *          octave nearest the previous note, so a run is typed as `E G A B`.
 *   rest   `r`, or `-`
 *   :len   a length in beats (`:0.5`, `:2`, `:1/2`) or a word (`w h q e s`, a trailing `.` dots it).
 *          A length sticks until the next one, so `E:0.5 G A` is three eighths.
 *   |      starts the next bar. Optional: a bar that fills up moves on by itself.
 *   A note may run past the barline (a tie into the next bar); the next note continues after it.
 */

export interface MelodyParse {
  notes: NoteEvent[];
  /** Where the text stops, in beats from bar 1 beat 1 (a trailing rest counts): the step-entry cursor. */
  end: number;
  /** What couldn't be read, each with the bar it was in. Empty means the text is clean. */
  errors: string[];
}

type Meterish = Pick<Tune, "key" | "meter">;

const WORD_BEATS: Record<string, number> = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 };
const EPS = 1e-6;
const round4 = (n: number) => Math.round(n * 10000) / 10000;
/** Notes sit in octaves 1–7 (C1–B7): wider is a typo, not a melody. */
const OCTAVES = [1, 2, 3, 4, 5, 6, 7];

export function parseDuration(s: string): number | null {
  const word = /^([whqes])(\.?)$/i.exec(s);
  if (word) return WORD_BEATS[word[1].toLowerCase()] * (word[2] ? 1.5 : 1);
  const frac = /^(\d+)\/(\d+)$/.exec(s);
  const n = frac ? Number(frac[1]) / Number(frac[2]) : /^\d*\.?\d+$/.test(s) ? Number(s) : NaN;
  return Number.isFinite(n) && n > 0 && n <= 32 ? round4(n) : null;
}

const NOTE_TOKEN = /^([A-Ga-g])([#b]{0,2})(\d)?(?::(\S+))?$/;
const REST_TOKEN = /^[rR-](?::(\S+))?$/;

/** The octave of `letter+accidental` that lands nearest `near` (a MIDI number). */
function nearestPitch(name: string, near: number): string {
  let best = `${name}4`;
  let gap = Infinity;
  for (const o of OCTAVES) {
    const g = Math.abs(midiOf(`${name}${o}`) - near);
    if (g < gap - EPS) [best, gap] = [`${name}${o}`, g];
  }
  return best;
}

/** Read the text notation. Anything unreadable is skipped and reported; the rest still parses. */
export function parseMelody(text: string, tune: Meterish): MelodyParse {
  const bpb = tune.meter[0];
  const notes: NoteEvent[] = [];
  const errors: string[] = [];
  let t = 0; // beats from bar 1 beat 1
  let len = 1; // the sticky length
  let lastBar = 0; // 0-based bar the last token started in
  let started = false;
  let prev = 72; // C5: where a first note without an octave goes

  const barOf = (beats: number) => Math.floor(beats / bpb + EPS);
  for (const tok of text.replace(/\|/g, " | ").split(/\s+/).filter(Boolean)) {
    if (tok === "|") {
      if (started) t = Math.max(t, (lastBar + 1) * bpb);
      continue;
    }
    const note = NOTE_TOKEN.exec(tok);
    const rest = note ? null : REST_TOKEN.exec(tok);
    const lenText = note ? note[4] : rest?.[1];
    if (!note && !rest) {
      errors.push(`Bar ${barOf(t) + 1}: couldn't read “${tok}”.`);
      continue;
    }
    if (lenText !== undefined) {
      const d = parseDuration(lenText);
      if (d === null) {
        errors.push(`Bar ${barOf(t) + 1}: “${lenText}” isn't a length in “${tok}”. Use beats (0.5, 2, 1/2) or q, e, h, w.`);
        continue;
      }
      len = d;
    }
    started = true;
    const bar = barOf(t);
    lastBar = bar;
    if (note) {
      const name = note[1].toUpperCase() + note[2];
      const pitch = note[3] ? `${name}${note[3]}` : nearestPitch(name, prev);
      if (note[3] && Number(note[3]) < 1) {
        errors.push(`Bar ${bar + 1}: octave 0 is below the range in “${tok}”.`);
      } else {
        prev = midiOf(pitch);
        notes.push({ at: { bar: bar + 1, beat: round4(1 + t - bar * bpb) }, beats: len, pitch });
      }
    }
    t = round4(t + len);
  }
  return { notes, end: t, errors };
}

const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

/** A MIDI note as a spelled pitch for this key: sharps in the sharp keys, flats everywhere else ("Bb4", "F#5"). */
export function spellForKey(midi: number, key: Tune["key"]): string {
  const names = keySignature(key.tonic, key.mode) >= 1 ? SHARP_NAMES : FLAT_NAMES;
  return `${names[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}

const num = (n: number) => String(round4(n));

/** The text notation for a melody, one bar a line: what the editor shows, and what `parseMelody` reads back. */
export function formatMelody(tune: Pick<Tune, "meter" | "melody">, opts: { end?: number } = {}): string {
  const bpb = tune.meter[0];
  const start = (n: NoteEvent) => round4((n.at.bar - 1) * bpb + n.at.beat - 1);
  const notes = [...tune.melody].sort((a, b) => start(a) - start(b));
  if (notes.length === 0) return "";
  const lastBar = notes[notes.length - 1].at.bar;
  let t = 0;
  let len = 1;
  const out = (label: string, d: number) => {
    const s = d === len ? label : `${label}:${num(d)}`;
    len = d;
    return s;
  };
  const lines: string[] = [];
  for (let bar = 1; bar <= lastBar; bar++) {
    const from = (bar - 1) * bpb;
    const here = notes.filter((n) => n.at.bar === bar);
    const toks: string[] = [];
    if (here.length === 0 && t > from + EPS) continue; // a held note still covers this bar
    t = Math.max(t, from);
    for (const n of here) {
      const s = start(n);
      if (s < t - EPS) continue; // overlaps the note before: one line only
      if (s > t + EPS) toks.push(out("r", round4(s - t)));
      toks.push(out(n.pitch, n.beats));
      t = round4(s + n.beats);
    }
    if (here.length === 0) {
      toks.push(out("r", bpb));
      t = from + bpb;
    }
    lines.push(`| ${toks.join(" ")}`);
  }
  // a rest after the last note (step entry parked there): keep it, so the cursor survives a reformat
  if (opts.end !== undefined && opts.end > t + EPS) lines[lines.length - 1] += ` ${out("r", round4(opts.end - t))}`;
  return `${lines.join("\n")} |`;
}

/**
 * How much of the form the melody covers: "full" once every bar has a note sounding in it, "anchors"
 * for a partial line (the engine then checks only where the melody is), "none" for an empty one.
 */
export function melodyCoverageOf(notes: NoteEvent[], tune: Pick<Tune, "meter" | "sections" | "formOrder" | "harmony">): Tune["melodyCoverage"] {
  if (notes.length === 0) return "none";
  const bpb = tune.meter[0];
  const bars = formBars(tune as Tune);
  const sounding = new Set<number>();
  for (const n of notes) {
    const from = (n.at.bar - 1) * bpb + n.at.beat - 1;
    const first = Math.floor(from / bpb + EPS);
    const last = Math.floor((from + n.beats - EPS) / bpb);
    for (let b = first; b <= last; b++) sounding.add(b + 1);
  }
  for (let b = 1; b <= bars; b++) if (!sounding.has(b)) return "anchors";
  return "full";
}

/** The tune with this melody on it (or none): coverage recomputed, the harmony untouched. */
export function withMelody(tune: Tune, notes: NoteEvent[]): Tune {
  return { ...tune, melody: notes, melodyCoverage: melodyCoverageOf(notes, tune) };
}

// ── Standard MIDI Files ──────────────────────────────────────────────

interface RawNote {
  tick: number;
  end: number;
  midi: number;
  channel: number;
}
export interface MidiTrackInfo {
  index: number;
  name: string;
  notes: number;
  /** Mean MIDI pitch: a melody sits above the bass. */
  mean: number;
}
interface MidiFile {
  ppq: number;
  tracks: { name: string; notes: RawNote[] }[];
}

/** Read the notes of every track of a Standard MIDI File. Throws a readable Error if it isn't one. */
export function readMidi(bytes: Uint8Array): MidiFile {
  const damaged = () => new Error("That MIDI file looks damaged.");
  let p = 0;
  const u8 = () => {
    if (p >= bytes.length) throw damaged();
    return bytes[p++];
  };
  const u16 = () => (u8() << 8) | u8();
  const u32 = () => ((u8() << 24) | (u8() << 16) | (u8() << 8) | u8()) >>> 0;
  const tag = () => String.fromCharCode(u8(), u8(), u8(), u8());
  const vlq = () => {
    let v = 0;
    for (let i = 0; i < 4; i++) {
      const b = u8();
      v = (v << 7) | (b & 0x7f);
      if (!(b & 0x80)) return v;
    }
    throw damaged();
  };

  if (bytes.length < 14 || tag() !== "MThd") throw new Error("That isn't a MIDI file (.mid).");
  const headLen = u32();
  u16(); // format: 0, 1 and 2 read the same here
  const count = u16();
  const division = u16();
  if (division & 0x8000) throw new Error("This MIDI file counts in SMPTE time, not beats, so it can't be lined up with the bars.");
  p = 8 + headLen;

  const tracks: MidiFile["tracks"] = [];
  for (let i = 0; i < count && p + 8 <= bytes.length; i++) {
    const id = tag();
    const len = u32();
    const end = Math.min(bytes.length, p + len);
    if (id !== "MTrk") {
      p = end;
      continue;
    }
    const notes: RawNote[] = [];
    const open = new Map<number, number>(); // channel*128+midi → start tick
    let name = "";
    let tick = 0;
    let status = 0;
    const close = (midi: number, channel: number) => {
      const key = channel * 128 + midi;
      const from = open.get(key);
      if (from === undefined) return;
      open.delete(key);
      if (tick > from) notes.push({ tick: from, end: tick, midi, channel });
    };
    while (p < end) {
      tick += vlq();
      let b = u8();
      if (b < 0x80) {
        if (!status) throw damaged();
        p--; // running status: this byte is data
        b = status;
      } else if (b < 0xf0) status = b;
      if (b === 0xff) {
        const type = u8();
        const n = vlq();
        if (type === 0x03) name = String.fromCharCode(...bytes.slice(p, p + n));
        p += n;
        if (type === 0x2f) break;
      } else if (b === 0xf0 || b === 0xf7) {
        p += vlq();
      } else {
        const kind = b & 0xf0;
        const channel = b & 0x0f;
        if (kind === 0xc0 || kind === 0xd0) {
          u8();
        } else {
          const d1 = u8();
          const d2 = u8();
          if (kind === 0x90 && d2 > 0) {
            close(d1, channel); // a repeated note ends the one still sounding
            open.set(channel * 128 + d1, tick);
          } else if (kind === 0x80 || kind === 0x90) close(d1, channel);
        }
      }
    }
    p = end;
    tracks.push({ name, notes });
  }
  if (tracks.every((t) => t.notes.length === 0)) throw new Error("There are no notes in that MIDI file.");
  return { ppq: division || 480, tracks };
}

/** The tracks worth offering: not empty, not the drum channel. */
export function midiTracks(file: MidiFile): MidiTrackInfo[] {
  return file.tracks
    .map((t, index) => {
      const pitched = t.notes.filter((n) => n.channel !== 9);
      return { index, name: t.name.trim() || `Track ${index + 1}`, notes: pitched.length, mean: pitched.reduce((s, n) => s + n.midi, 0) / (pitched.length || 1) };
    })
    .filter((t) => t.notes > 0);
}

/** Which track is the tune: one named like a melody, else the highest-sitting one with a real line in it. */
export function guessMelodyTrack(tracks: MidiTrackInfo[]): number | null {
  const named = tracks.find((t) => /melod|vocal|voice|lead|sax|trumpet|flute|violin|head/i.test(t.name) && t.notes >= 4);
  if (named) return named.index;
  const lines = tracks.filter((t) => t.notes >= 4);
  return (lines.length ? lines : tracks).sort((a, b) => b.mean - a.mean)[0]?.index ?? null;
}

export interface MidiMelody {
  notes: NoteEvent[];
  tracks: MidiTrackInfo[];
  track: number;
  /** Things the player should know: notes dropped, a long file trimmed. */
  warnings: string[];
}

/**
 * The top line of one track as a melody for this tune. Beat 1 of the file is bar 1 beat 1, unless
 * the file starts with a pickup: `pickupBeats` shifts the bar line so a 1-beat pickup lands on
 * beat 4. Starts and lengths snap to `grid` beats (a sixteenth by default). Chords in the track
 * keep their top note, and overlapping notes are cut where the next one starts.
 */
export function melodyFromMidi(
  bytes: Uint8Array,
  tune: Pick<Tune, "key" | "meter" | "sections" | "formOrder" | "harmony">,
  opts: { track?: number; pickupBeats?: number; grid?: number } = {},
): MidiMelody {
  const file = readMidi(bytes);
  const tracks = midiTracks(file);
  const track = opts.track ?? guessMelodyTrack(tracks);
  const chosen = track === null || track === undefined ? undefined : file.tracks[track];
  if (!chosen || track === null) throw new Error("There's no track with notes in that MIDI file.");

  const grid = opts.grid ?? 0.25;
  const pickup = opts.pickupBeats ?? 0;
  const bpb = tune.meter[0];
  const bars = formBars(tune as Tune);
  const warnings: string[] = [];
  const snap = (beats: number) => Math.round(beats / grid) * grid;

  // quantize, then keep the top note of every start
  const byStart = new Map<number, { start: number; end: number; midi: number }>();
  for (const n of chosen.notes) {
    if (n.channel === 9) continue;
    const start = round4(snap(n.tick / file.ppq) - pickup);
    const end = round4(Math.max(start + grid, snap(n.end / file.ppq) - pickup));
    const have = byStart.get(start);
    if (!have || n.midi > have.midi) byStart.set(start, { start, end, midi: n.midi });
  }
  const line = [...byStart.values()].sort((a, b) => a.start - b.start);

  const notes: NoteEvent[] = [];
  let before = 0;
  let after = 0;
  line.forEach((n, i) => {
    if (n.start < 0) return void before++;
    const bar = Math.floor(n.start / bpb + EPS);
    if (bar >= bars) return void after++;
    const end = Math.min(n.end, line[i + 1]?.start ?? n.end);
    if (end - n.start < EPS) return;
    notes.push({ at: { bar: bar + 1, beat: round4(1 + n.start - bar * bpb) }, beats: round4(end - n.start), pitch: spellForKey(n.midi, tune.key) });
  });
  if (before) warnings.push(`${before} note${before === 1 ? "" : "s"} before bar 1 left out. If the file starts with a pickup, set it.`);
  if (after) warnings.push(`${after} note${after === 1 ? "" : "s"} past the end of the form (${bars} bars) left out.`);
  if (notes.length === 0) warnings.push("No notes landed inside the form.");
  return { notes, tracks, track, warnings };
}
