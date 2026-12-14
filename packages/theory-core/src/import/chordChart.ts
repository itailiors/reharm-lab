/**
 * A chart typed (or read) off a lead sheet, bar by bar, in ordinary chord spelling. It is turned into
 * an iReal link so it goes through the one chart importer: same tune, same library, same id rules.
 */
import { parseIRealUrl, toIRealUrl } from "./ireal";

/** Lead-sheet suffix → iReal's spelling, longest first. */
const SUFFIXES: [RegExp, string][] = [
  [/^(?:min|mi|m|-)(?:[Mm]aj|MA|ma|M|Δ|\^)7?/, "-^7"],
  [/^(?:m7b5|mi7b5|min7b5|-7b5|ø7?|h7?)/, "h7"],
  [/^(?:dim7|o7|°7)/, "o7"],
  [/^(?:dim|o|°)/, "o"],
  [/^(?:[Mm]aj|MA|ma|M|Δ|\^)(?=13|9|7)/, "^"],
  [/^(?:[Mm]aj|MA|ma|Δ|\^)/, "^7"],
  [/^(?:min|mi|m|-)/, "-"],
  [/^(?:aug|\+)/, "+"],
];
const MODIFIER = /^(?:sus4?|alt|add9|b13|#11|b9|#9|#5|b5|b6|13|11|9|7|6)/;

/** "Cm7b5" → "Ch7", "C7sus4" → "C7sus", "F/A" → "F/A"; null when it isn't a chord we can read. */
export function toIRealChord(symbol: string): string | null {
  const text = symbol.replace(/♭/g, "b").replace(/♯/g, "#").replace(/[()\s,]/g, "");
  const m = /^([A-G][b#]?)(.*?)(?:\/([A-G][b#]?))?$/.exec(text);
  if (!m) return null;
  const [, root, suffix, bass] = m;
  // "69" is one quality; a slash inside it is not a bass note
  let rest = suffix.replace("6/9", "69");
  let out = "";
  for (const [re, ireal] of SUFFIXES) {
    const hit = re.exec(rest);
    if (hit) {
      out = ireal;
      rest = rest.slice(hit[0].length);
      break;
    }
  }
  while (rest) {
    const hit = MODIFIER.exec(rest);
    if (!hit) return null;
    out += hit[0] === "sus4" ? "sus" : hit[0];
    rest = rest.slice(hit[0].length);
  }
  return root + out + (bass ? `/${bass}` : "");
}

export interface ChordChart {
  title: string;
  /** "Eb", or "C-" for minor, as iReal writes it. */
  key: string;
  /** One entry per bar: its chords separated by spaces; empty or "%" repeats what is sounding. */
  bars: string[];
}

export interface ChartProblem {
  /** 1-based. */
  bar: number;
  text: string;
}

const NO_CHORD = /^n\.?c\.?$/i;

/** The chords that can't be read, so the player can fix them before anything is imported. */
export function chartProblems(bars: string[]): ChartProblem[] {
  return bars.flatMap((cell, i) => {
    const words = cell.split(/\s+/).filter(Boolean);
    // "%" means the whole bar again, so it only stands alone
    if (words.length === 1 && words[0] === "%") return [];
    return words.filter((w) => !NO_CHORD.test(w) && !toIRealChord(w)).map((text) => ({ bar: i + 1, text }));
  });
}

/** The chart as an irealb:// link; null when there is no chord in it or one can't be read. */
export function chartToIRealUrl({ title, key, bars }: ChordChart): string | null {
  const cells = bars.map((cell) => cell.split(/\s+/).filter(Boolean));
  while (cells.length && !cells[cells.length - 1].length) cells.pop();
  if (!cells.length || chartProblems(bars).length) return null;
  const music = cells.map((words, i) => {
    if (words.join("") === "%") return "x";
    // two spaces: an empty bar holds the chord before it
    if (!words.length) return i ? "  " : "n";
    return words.map((w) => (NO_CHORD.test(w) ? "n" : toIRealChord(w))).join(" ");
  });
  // "=" separates the fields of an iReal link
  return toIRealUrl({ title: title.replace(/=/g, "-").trim() || "My lead sheet", composer: "", style: "Medium Swing", key, music: `[T44${music.join("|")}Z` });
}

/**
 * The link for this chart under a title no tune in the library uses: importing over an existing id
 * would replace that tune, and a lead sheet has no composer to tell two of a title apart.
 */
export function newChartUrl(chart: ChordChart, taken: ReadonlySet<string>): string | null {
  const title = chart.title.trim();
  for (let n = 1; ; n++) {
    const url = chartToIRealUrl({ ...chart, title: n === 1 ? title : `${title} (${n})` });
    if (!url || !taken.has(parseIRealUrl(url).songs[0].tune.id)) return url;
  }
}
