/**
 * Typed changes: a chart written the way a player jots it down, for people without iReal Pro.
 *
 *   Am7 | Dm7 | G7 | Cmaj7 C7 | Fmaj7 | Bm7b5 E7(b9) | Am7 | % |
 *
 * `|` (or a new line) ends a bar, spaces split a bar between chords, `/` holds the chord one more
 * slot ("C7 / F7 /" = two beats each), an empty bar ("| |") lets the chord ring on, `%` repeats the
 * bar before, N.C. holds, and a leading `3/4` sets the meter. Chord spellings from lead sheets and iReal both read: Cm7, C-7, Cmi7, CΔ7, CM7, Cø, Co7,
 * C7alt, C7(b9,#11), C6/9, F/A. The key is the tune's last tonic-sounding chord.
 */
import { analyzeTune } from "../analysis";
import { chroma } from "../pitch";
import type { ChordEvent, Quality, Tune } from "../types";
import { parseQuality, slugify, splitBar, type ImportedSong } from "./ireal";

export class ChartTextError extends Error {}

export interface TypedChart {
  title: string;
  /** The changes, bars between `|`. */
  text: string;
}

/** What `readTypedChanges` found, before anything is saved: for the live line under the box. */
export interface ChartReading {
  bars: number;
  meter: [number, number];
  key: Tune["key"];
}

type Shape = Pick<ChordEvent, "root" | "quality" | "extensions" | "alterations"> & { bass?: string };

const ROOT = /^([A-G])(bb|##|b|#)?/;
const NOTE = /^[A-G](?:bb|##|b|#)?$/;

/** One chord symbol, any common spelling, or null. */
export function parseTypedChord(token: string): Shape | null {
  const s = token.replace(/♭/g, "b").replace(/♯/g, "#");
  const r = ROOT.exec(s);
  if (!r) return null;
  let rest = s.slice(r[0].length);
  let bass: string | undefined;
  const slash = rest.lastIndexOf("/");
  if (slash >= 0 && NOTE.test(rest.slice(slash + 1))) {
    bass = rest.slice(slash + 1);
    rest = rest.slice(0, slash);
  }
  // into iReal's spelling, which parseQuality reads: - minor, ^ major 7th, h half-dim, o dim
  const q = rest
    .replace(/Δ/g, "^")
    .replace(/ø/g, "h")
    .replace(/°/g, "o")
    .replace(/^(maj|Maj|MAJ|ma|Ma|M)$/, "") // a bare "Cmaj" / "CM" is the triad
    .replace(/^(maj|Maj|MAJ|ma|Ma|M)(?![a-z])/, "^")
    .replace(/^(min|mi|m)(?!aj)/, "-")
    .replace(/maj|Maj|ma(?=\d)|M(?=7)/g, "^")
    .replace(/dim/g, "o")
    .replace(/aug/g, "+")
    .replace(/sus4/g, "sus")
    .replace(/6\/9/g, "69")
    .replace(/[(),\s]/g, "");
  const p = parseQuality(q);
  if (p.leftover !== "") return null;
  return {
    root: r[0],
    quality: p.quality,
    extensions: p.extensions,
    alterations: p.alterations,
    ...(bass && chroma(bass) !== chroma(r[0]) ? { bass } : {}),
  };
}

const TONIC: Partial<Record<Quality, "major" | "minor">> = { maj: "major", "6": "major", maj7: "major", m: "minor", m6: "minor", m7: "minor", mMaj7: "minor" };

/**
 * The key: the last chord if it sounds like home. A tune that ends on a turnaround: the latest
 * major chord, else the latest minor one that isn't the ii of a ii–V (a minor 7th going to a
 * dominant a 4th up). Else the first chord's root, in major.
 */
function keyOf(harmony: ChordEvent[]): Tune["key"] {
  const twoOfTwoFive = (i: number) => {
    const c = harmony[i];
    const next = harmony[i + 1];
    return c.quality === "m7" && !!next && next.quality === "7" && (chroma(next.root) - chroma(c.root) + 12) % 12 === 5;
  };
  const home = (i: number, want?: "major" | "minor") => {
    const c = harmony[i];
    const mode = TONIC[c.quality];
    return mode && (!want || mode === want) && !twoOfTwoFive(i) ? { tonic: c.root, mode } : null;
  };
  const latest = (want: "major" | "minor") => {
    for (let i = harmony.length - 1; i >= 0; i--) {
      const k = home(i, want);
      if (k) return k;
    }
    return null;
  };
  return home(harmony.length - 1) ?? latest("major") ?? latest("minor") ?? { tonic: harmony[0].root, mode: "major" };
}

function read(text: string): { harmony: ChordEvent[]; bars: number; meter: [number, number] } {
  let body = text.trim();
  let meter: [number, number] = [4, 4];
  const time = /^(2|3|4|5|6)\/(4|8)(?=\s|\|)/.exec(body);
  if (time) {
    meter = [Number(time[1]), Number(time[2])];
    body = body.slice(time[0].length);
  }
  // A line end is a barline. "||" is a double barline (no bar); "| |" is a bar where the chord rings on.
  const segments = body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("|")
    .split("|");
  while (segments.length && !segments[0].trim()) segments.shift();
  while (segments.length && !segments[segments.length - 1].trim()) segments.pop();
  const bars = segments.filter((s) => s !== "").map((s) => s.trim().split(/\s+/).filter(Boolean));
  if (!bars.length) throw new ChartTextError("Type the chords, with a | between bars.");

  const harmony: ChordEvent[] = [];
  const bad: string[] = [];
  let prev: (Shape | "hold")[] = [];
  bars.forEach((tokens, k) => {
    const barNo = k + 1;
    let slots: (Shape | "hold")[];
    if (!tokens.length) {
      slots = ["hold"]; // "| |": the chord rings on
    } else if (tokens.length === 1 && tokens[0] === "%") {
      if (!prev.length) bad.push(`bar 1: “%” repeats the bar before, and there isn't one`);
      slots = prev;
    } else {
      slots = tokens.map((t) => {
        // N.C. holds too, as the iReal import reads it (a chart has no rests)
        if (t === "/" || t === "%" || /^N\.?C\.?$/i.test(t)) return "hold";
        const c = parseTypedChord(t);
        if (!c) bad.push(`bar ${barNo}: “${t}”`);
        return c ?? "hold";
      });
    }
    prev = slots;
    const durs = splitBar(slots.length, meter[0]);
    let beat = 1;
    slots.forEach((s, j) => {
      const last = harmony[harmony.length - 1];
      if (s === "hold") {
        if (last) last.beats += durs[j];
      } else {
        harmony.push({ id: `b${barNo}.${beat}`, at: { bar: barNo, beat }, beats: durs[j], ...s });
      }
      beat += durs[j];
    });
  });
  if (bad.length) {
    const more = bad.length > 3 ? ` and ${bad.length - 3} more` : "";
    throw new ChartTextError(`I can't read ${bad.slice(0, 3).join(", ")}${more}. Write chords like Am7, D7(b9), Bm7b5 or F/A.`);
  }
  if (!harmony.length) throw new ChartTextError("There are no chords in that yet.");
  if (harmony[0].at.bar !== 1 || harmony[0].at.beat !== 1) throw new ChartTextError("Start bar 1 with a chord, not a / or %.");
  return { harmony, bars: bars.length, meter };
}

/** Read the changes without building the tune (cheap enough to run on every keystroke). */
export function readTypedChanges(text: string): ChartReading {
  const { harmony, bars, meter } = read(text);
  return { bars, meter, key: keyOf(harmony) };
}

/**
 * `typed-<slug>`: the same title updates the same tune. A title the slug can't spell (Hebrew,
 * emoji) gets a short hash of itself, so two such titles never land on one id.
 */
function typedId(title: string): string {
  const slug = slugify(title);
  if (!/[^\x20-\x7e]/.test(title)) return `typed-${slug}`;
  let h = 0x811c9dc5; // FNV-1a
  for (const ch of title) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `typed-${slug}-${h.toString(36)}`;
}

/** Typed changes → a tune, the same shape an iReal import gives. Throws ChartTextError with a readable message. */
export function parseTypedChart({ title, text }: TypedChart): ImportedSong {
  const name = title.trim();
  if (!name) throw new ChartTextError("Give the tune a title.");
  const { harmony, bars, meter } = read(text);
  const tune: Tune = analyzeTune({
    id: typedId(name),
    title: name,
    key: keyOf(harmony),
    meter,
    feel: meter[0] === 3 ? "waltz" : "swing",
    tempo: meter[0] === 3 ? 150 : 140,
    sections: [{ id: "A1", label: "A", startBar: 1, bars }],
    formOrder: ["A1"],
    harmony,
    melody: [],
    melodyCoverage: "none",
    source: { kind: "manual", personalUseOnly: true },
  });
  return { tune, style: "Typed changes", warnings: [] };
}
