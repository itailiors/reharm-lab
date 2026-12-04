import { spellForKey } from "./melodyInput";
import { chroma, midiOf } from "./pitch";
import { formBars } from "./time";
import { transposeTune } from "./transpose";
import type { NoteEvent, Tune } from "./types";

/*
 * MusicXML (score-partwise) → the melody of a tune. Pure and synchronous: the caller unzips an
 * `.mxl` and hands over the XML text. It keeps the top line of one part, lines the bars up with the
 * chart's form (unrolling repeats and first/second endings when that is what makes the lengths
 * match), and moves the melody into the chart's key when the file is in another.
 */

// ── a small XML reader: MusicXML is well-formed, so tags, attributes, text and entities are enough ──

interface XNode {
  name: string;
  attrs: Record<string, string>;
  kids: XNode[];
  text: string;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
    e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENTITIES[e] ?? m),
  );

export function parseXml(src: string): XNode {
  const clean = src
    .replace(/^﻿/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\?[\s\S]*?\?>/g, "")
    .replace(/<!DOCTYPE[^>]*>/gi, "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_, t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;"));
  const root: XNode = { name: "#root", attrs: {}, kids: [], text: "" };
  const stack = [root];
  const tag = /<(\/?)([^\s/>]+)([^>]*?)(\/?)>|([^<]+)/g;
  for (let m = tag.exec(clean); m; m = tag.exec(clean)) {
    const top = stack[stack.length - 1];
    if (m[5] !== undefined) {
      top.text += decode(m[5]);
    } else if (m[1]) {
      if (stack.length > 1) stack.pop();
    } else {
      const attrs: Record<string, string> = {};
      for (const a of m[3].matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attrs[a[1]] = decode(a[2] ?? a[3] ?? "");
      const node: XNode = { name: m[2], attrs, kids: [], text: "" };
      top.kids.push(node);
      if (!m[4]) stack.push(node);
    }
  }
  return root.kids[0] ?? root;
}

const kid = (n: XNode | undefined, name: string) => n?.kids.find((k) => k.name === name);
const kidsOf = (n: XNode | undefined, name: string) => n?.kids.filter((k) => k.name === name) ?? [];
const text = (n: XNode | undefined, name?: string) => (name ? kid(n, name) : n)?.text.trim() ?? "";
const int = (n: XNode | undefined, name?: string) => Number.parseInt(text(n, name), 10);

// ── one part, measure by measure ──

interface RawNote {
  /** Quarter-note beats from the start of its measure. */
  start: number;
  dur: number;
  pitch: string;
  midi: number;
  tieStop: boolean;
}
interface Measure {
  number: string;
  implicit: boolean;
  /** Quarter beats the bar holds, from the time signature (a pickup: what it actually holds). */
  length: number;
  notes: RawNote[];
  forward: boolean;
  backward: boolean;
  times: number;
  /** The first/second endings this bar belongs to; undefined outside any ending. */
  endings?: number[];
}
interface PartRead {
  id: string;
  name: string;
  measures: Measure[];
  fifths?: number;
  minor: boolean;
  meterBeats?: number;
  noteCount: number;
  meanPitch: number;
}

const accidental = (alter: number) => (alter > 0 ? "#".repeat(alter) : alter < 0 ? "b".repeat(-alter) : "");

function readPart(part: XNode, names: Map<string, string>): PartRead {
  const measures: Measure[] = [];
  let divisions = 1;
  let beats = 4;
  let beatType = 4;
  let shift = 0; // concert pitch: chromatic + 12 × octave-change of a transposing part
  let fifths: number | undefined;
  let minor = false;
  let meterBeats: number | undefined;
  let ending: number[] | undefined;

  for (const m of kidsOf(part, "measure")) {
    const nominal = () => (beats * 4) / beatType;
    const measure: Measure = {
      number: m.attrs.number ?? String(measures.length + 1),
      implicit: m.attrs.implicit === "yes" || m.attrs.number === "0",
      length: 0,
      notes: [],
      forward: false,
      backward: false,
      times: 2,
    };
    let cur = 0; // in divisions
    let last = 0;
    let top = 0;
    for (const el of m.kids) {
      if (el.name === "attributes") {
        if (kid(el, "divisions")) divisions = int(el, "divisions") || divisions;
        const key = kid(el, "key");
        if (key && fifths === undefined && kid(key, "fifths")) {
          fifths = int(key, "fifths");
          minor = text(key, "mode") === "minor";
        }
        const time = kid(el, "time");
        if (time && kid(time, "beats")) {
          beats = Number.parseInt(text(time, "beats"), 10) || beats; // an additive meter ("3+2") reads as its first number
          beatType = int(time, "beat-type") || beatType;
          meterBeats ??= nominal();
        }
        const tr = kid(el, "transpose");
        if (tr) shift = (int(tr, "chromatic") || 0) + 12 * (int(tr, "octave-change") || 0);
      } else if (el.name === "note") {
        const dur = int(el, "duration") || 0;
        const chord = !!kid(el, "chord");
        const start = chord ? last : cur;
        const p = kid(el, "pitch");
        if (!kid(el, "grace") && p) {
          const step = text(p, "step");
          const alter = int(p, "alter") || 0;
          const octave = int(p, "octave");
          if (step && Number.isFinite(octave)) {
            let pitch = `${step}${accidental(alter)}${octave}`;
            let midi = midiOf(pitch);
            if (shift) {
              midi += shift;
              pitch = ""; // respelled once the key is known
            }
            measure.notes.push({ start: start / divisions, dur: dur / divisions, pitch, midi, tieStop: kidsOf(el, "tie").some((t) => t.attrs.type === "stop") });
          }
        }
        if (!chord && !kid(el, "grace")) {
          last = cur;
          cur += dur;
        }
      } else if (el.name === "backup") {
        cur -= int(el, "duration") || 0;
      } else if (el.name === "forward") {
        cur += int(el, "duration") || 0;
      } else if (el.name === "barline") {
        const rep = kid(el, "repeat");
        if (rep?.attrs.direction === "forward") measure.forward = true;
        if (rep?.attrs.direction === "backward") {
          measure.backward = true;
          measure.times = Number.parseInt(rep.attrs.times ?? "2", 10) || 2;
        }
        const end = kid(el, "ending");
        if (end?.attrs.type === "start") ending = (end.attrs.number ?? "").split(/[,\s]+/).map(Number).filter(Number.isFinite);
        if (end && end.attrs.type !== "start") measure.endings = ending ?? measure.endings; // the closing bar still belongs to it
        if (end && end.attrs.type !== "start") ending = undefined;
      }
      top = Math.max(top, cur);
    }
    if (ending && !measure.endings) measure.endings = ending;
    measure.length = measure.implicit ? top / divisions : nominal();
    measures.push(measure);
  }

  const all = measures.flatMap((m) => m.notes);
  return {
    id: part.attrs.id ?? "",
    name: names.get(part.attrs.id ?? "") ?? "",
    measures,
    fifths,
    minor,
    meterBeats,
    noteCount: all.length,
    meanPitch: all.reduce((s, n) => s + n.midi, 0) / (all.length || 1),
  };
}

const MAJOR_TONICS = ["Cb", "Gb", "Db", "Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#"];
const MINOR_TONICS = ["Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#", "G#", "D#", "A#"];
const keyOf = (fifths: number, minor: boolean) => ({ tonic: (minor ? MINOR_TONICS : MAJOR_TONICS)[fifths + 7] ?? "C", mode: (minor ? "minor" : "major") as "major" | "minor" });

/** The order the bars are played in: repeats and first/second endings unrolled (no D.S., no coda). */
function playbackOrder(measures: Measure[]): number[] {
  const order: number[] = [];
  let repeatStart = 0;
  let pass = 1;
  let jumped = false;
  let prevEnding = false;
  for (let i = 0; i < measures.length && order.length < measures.length * 6 + 16; ) {
    const m = measures[i];
    if (m.forward && !(jumped && i === repeatStart)) {
      repeatStart = i;
      pass = 1;
    }
    if (!jumped && prevEnding && !m.endings && pass > 1) pass = 1; // walked out of the last ending: the next repeat starts fresh
    jumped = false;
    prevEnding = !!m.endings;
    if (m.endings && !m.endings.includes(pass)) {
      i++;
      continue;
    }
    order.push(i);
    if (m.backward && pass < m.times) {
      pass++;
      i = repeatStart;
      jumped = true;
    } else {
      i++;
    }
  }
  return order;
}

export interface MusicXmlPart {
  index: number;
  name: string;
  notes: number;
}
export interface MusicXmlMelody {
  notes: NoteEvent[];
  parts: MusicXmlPart[];
  part: number;
  title: string;
  /** Bars in the file as written (a pickup not counted). */
  fileBars: number;
  /** Repeats and endings were played out to fill the chart's form. */
  unrolled: boolean;
  /** The key the file is written in, if it says. */
  fileKey?: { tonic: string; mode: "major" | "minor" };
  /** Semitones the melody was moved to land in the chart's key (0 when it already was). */
  transposed: number;
  warnings: string[];
}

export interface MusicXmlOptions {
  part?: number;
  /** "auto": play repeats out only when that makes the bar count match the chart. */
  unroll?: "auto" | "yes" | "no";
  /** "auto" moves the melody into the chart's key; a number is a fixed shift in semitones (0 keeps the file's key). */
  transpose?: "auto" | number;
}

type Chart = Pick<Tune, "key" | "meter" | "sections" | "formOrder" | "harmony">;

const MELODY_PART = /melod|vocal|voice|lead|sax|trumpet|flute|violin|clarinet|oboe|horn|head/i;
const EPS = 1e-6;
const r4 = (n: number) => Math.round(n * 10000) / 10000;

/** Read a MusicXML score as the melody of `tune`. Throws a readable Error when it isn't a usable score. */
export function melodyFromMusicXml(xml: string, tune: Chart, opts: MusicXmlOptions = {}): MusicXmlMelody {
  const root = parseXml(xml);
  if (root.name === "score-timewise") throw new Error("This MusicXML is the timewise kind, which scores almost never use. Export it again as a normal (partwise) MusicXML.");
  if (root.name !== "score-partwise") throw new Error("That isn't a MusicXML score.");

  const names = new Map<string, string>();
  for (const sp of kidsOf(kid(root, "part-list"), "score-part")) names.set(sp.attrs.id ?? "", text(sp, "part-name"));
  const parts = kidsOf(root, "part").map((p) => readPart(p, names));
  const usable = parts.map((p, index) => ({ p, index })).filter(({ p }) => p.noteCount > 0);
  if (usable.length === 0) throw new Error("There are no notes in that score.");

  const named = usable.find(({ p }) => MELODY_PART.test(p.name) && p.noteCount >= 4);
  const lines = usable.filter(({ p }) => p.noteCount >= 4);
  const picked =
    usable.find(({ index }) => index === opts.part) ??
    named ??
    [...(lines.length ? lines : usable)].sort((a, b) => b.p.meanPitch - a.p.meanPitch)[0];
  const { p: part, index: partIndex } = picked;
  const warnings: string[] = [];

  // ── bars: a pickup is the first bar when it is marked and short; the form's bar 1 comes after it ──
  const hasPickup = part.measures[0]?.implicit && part.measures.length > 1;
  const body = hasPickup ? part.measures.slice(1) : part.measures;
  const pickupLen = hasPickup ? part.measures[0].length : 0;
  const bars = formBars(tune as Tune);
  const bpb = tune.meter[0];

  const writtenOrder = body.map((_, i) => i);
  const rolled = playbackOrder(body);
  const hasRepeats = body.some((m) => m.forward || m.backward || m.endings);
  const wantUnroll = opts.unroll === "yes" || (opts.unroll !== "no" && hasRepeats && body.length !== bars && rolled.length === bars);
  const order = wantUnroll ? rolled : writtenOrder;
  if (body.length !== bars && !wantUnroll) {
    warnings.push(
      hasRepeats && rolled.length !== bars
        ? `The file has ${body.length} bars (${rolled.length} with repeats played out), and this chart has ${bars}. The melody is placed bar for bar, so check it lines up.`
        : `The file has ${body.length} bars and this chart has ${bars}. The melody is placed bar for bar, so check it lines up.`,
    );
  }
  if (wantUnroll && opts.unroll !== "yes") warnings.push(`Repeats and endings played out: ${body.length} written bars make the chart's ${bars}.`);
  if (part.meterBeats !== undefined && Math.abs(part.meterBeats - bpb) > EPS) {
    warnings.push(`The file is in ${r4(part.meterBeats)} beats a bar and this chart in ${bpb}.`);
  }
  if (pickupLen > 0) warnings.push(`A ${r4(pickupLen)}-beat pickup before bar 1 was left out (a chart's bar 1 starts on its downbeat).`);

  // ── lay the bars end to end, keep the top note of each onset, join the ties ──
  type Abs = { start: number; dur: number; midi: number; pitch: string; tieStop: boolean };
  const flat: Abs[] = [];
  let at = 0;
  for (const i of order) {
    const m = body[i];
    const byStart = new Map<number, RawNote>();
    for (const n of m.notes) {
      const k = r4(n.start);
      const have = byStart.get(k);
      if (!have || n.midi > have.midi) byStart.set(k, n);
    }
    for (const n of byStart.values()) flat.push({ start: r4(at + n.start), dur: n.dur, midi: n.midi, pitch: n.pitch, tieStop: n.tieStop });
    at += m.length;
  }
  flat.sort((a, b) => a.start - b.start);
  const line: Abs[] = [];
  for (const n of flat) {
    const prev = line[line.length - 1];
    if (n.tieStop && prev && prev.midi === n.midi && Math.abs(prev.start + prev.dur - n.start) < 1e-3) prev.dur = r4(prev.dur + n.dur);
    else line.push({ ...n });
  }

  // ── the key: the melody goes where the chart is ──
  const fileKey = part.fifths === undefined ? undefined : keyOf(part.fifths, part.minor);
  const spelling = fileKey ?? tune.key;
  let moved: NoteEvent[] = [];
  let dropped = 0;
  line.forEach((n, i) => {
    const bar = Math.floor(n.start / bpb + EPS);
    if (bar >= bars) return void dropped++;
    const end = Math.min(r4(n.start + n.dur), line[i + 1]?.start ?? Infinity);
    if (end - n.start < EPS) return;
    moved.push({ at: { bar: bar + 1, beat: r4(1 + n.start - bar * bpb) }, beats: r4(end - n.start), pitch: n.pitch || spellForKey(n.midi, spelling) });
  });
  if (dropped) warnings.push(`${dropped} note${dropped === 1 ? "" : "s"} past the end of the chart's ${bars} bars left out.`);

  let transposed = 0;
  const want = opts.transpose ?? "auto";
  if (want === "auto" && fileKey && chroma(fileKey.tonic) !== chroma(tune.key.tonic)) {
    const up = (chroma(tune.key.tonic) - chroma(fileKey.tonic) + 12) % 12;
    transposed = up > 6 ? up - 12 : up;
    const moved2 = transposeTune({ ...(tune as Tune), key: fileKey, harmony: [], melody: moved }, tune.key.tonic).melody;
    moved = moved2;
    warnings.push(`The file is in ${fileKey.tonic}${fileKey.mode === "minor" ? " minor" : ""} and this chart in ${tune.key.tonic}: the melody was moved ${Math.abs(transposed)} semitone${Math.abs(transposed) === 1 ? "" : "s"} ${transposed > 0 ? "up" : "down"}.`);
  } else if (typeof want === "number" && want !== 0) {
    transposed = want;
    const to = spellForKey(midiOf("C4") + ((chroma(fileKey?.tonic ?? tune.key.tonic) + want + 12) % 12), tune.key).replace(/\d+$/, "");
    moved = transposeTune({ ...(tune as Tune), key: fileKey ?? tune.key, harmony: [], melody: moved }, to).melody;
  }

  if (moved.length === 0) warnings.push("No notes landed inside the chart.");
  return {
    notes: moved,
    parts: usable.map(({ p, index }) => ({ index, name: p.name.trim() || `Part ${index + 1}`, notes: p.noteCount })),
    part: partIndex,
    title: text(kid(kid(root, "work"), "work-title")) || text(kid(root, "movement-title")),
    fileBars: body.length,
    unrolled: wantUnroll,
    fileKey,
    transposed,
    warnings,
  };
}
