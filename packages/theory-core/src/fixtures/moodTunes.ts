import { parseMelody } from "../melodyInput";
import { romanFor } from "../analysis";
import { MOOD_ID_PREFIX } from "../moods";
import type { ChordEvent, Quality, Tune } from "../types";

/*
 * Same Tune, New Mood: the tunes of the mood videos, with melody, so the mood recipes (moods.ts) can
 * check every swap against the notes.
 *
 * All of these are traditional or 18th/19th-century tunes, public domain everywhere (every writer died
 * well over 70 years ago; Happy Birthday's melody is the Hill sisters' 1893 "Good Morning to All").
 * The melodies here are the common versions, typed in by hand. Check them against a printed source
 * before calling them authoritative (theory-core rule: a shipped melody is verified against sheet music).
 *
 * Chords are the plain "as written" harmony a beginner's songbook would print, in C (Auld Lang Syne
 * in F, as it's usually sung). Ids start with `mood-` so the web app knows to load this file.
 */


const QUAL: Record<string, Quality> = { "": "maj", m: "m", "7": "7", maj7: "maj7", m7: "m7", "6": "6", m6: "m6", dim7: "dim7" };

/** "C | F C | G7:2 C:1" → chord events. A bar's chords share it equally unless given `:beats`. */
function chords(text: string, bpb: number, tonic: string): ChordEvent[] {
  const out: ChordEvent[] = [];
  text.split("|").forEach((bar, i) => {
    const toks = bar.trim().split(/\s+/).filter(Boolean);
    const parsed = toks.map((t) => {
      const m = /^([A-G][b#]?)(maj7|m7|m6|m|7|6|dim7)?(?::(\d+(?:\.\d+)?))?$/.exec(t);
      if (!m) throw new Error(`moodTunes: can't read chord “${t}”`);
      return { root: m[1], quality: QUAL[m[2] ?? ""], beats: m[3] ? Number(m[3]) : 0 };
    });
    const given = parsed.reduce((s, p) => s + p.beats, 0);
    const free = parsed.filter((p) => !p.beats).length;
    let beat = 1;
    for (const p of parsed) {
      const beats = p.beats || (bpb - given) / free;
      out.push({
        id: `c${out.length + 1}`,
        at: { bar: i + 1, beat },
        beats,
        root: p.root,
        quality: p.quality,
        extensions: [],
        alterations: [],
        analysis: romanFor(p, tonic),
      });
      beat += beats;
    }
  });
  return out;
}

interface Spec {
  slug: string;
  title: string;
  composer: string;
  tonic: string;
  meter: [number, number];
  feel: Tune["feel"];
  tempo: number;
  chords: string;
  melody: string;
}

function tune(s: Spec): Tune {
  const harmony = chords(s.chords, s.meter[0], s.tonic);
  const bars = Math.max(...harmony.map((c) => c.at.bar));
  const base = { key: { tonic: s.tonic, mode: "major" as const }, meter: s.meter };
  const parsed = parseMelody(s.melody, base);
  if (parsed.errors.length) throw new Error(`moodTunes ${s.slug}: ${parsed.errors.join(" ")}`);
  return {
    id: MOOD_ID_PREFIX + s.slug,
    title: s.title,
    composer: s.composer,
    ...base,
    feel: s.feel,
    tempo: s.tempo,
    sections: [{ id: "A", label: "Tune", startBar: 1, bars }],
    formOrder: ["A"],
    harmony,
    melody: parsed.notes,
    melodyCoverage: "full",
    source: { kind: "manual", personalUseOnly: true },
    rights: { kind: "public-domain", note: "Traditional tune, public domain everywhere. Common version, typed in by hand." },
  };
}

/** The twelve tunes of the first mood videos, in episode order. */
export const MOOD_TUNES: Tune[] = [
  tune({
    slug: "twinkle",
    title: "Twinkle, Twinkle, Little Star",
    composer: "French melody (1761)",
    tonic: "C",
    meter: [4, 4],
    feel: "straight8",
    tempo: 92,
    chords: "C | F C | F C | G7 C | C F | C G7 | C F | C G7 | C | F C | F C | G7 C",
    melody:
      "C5 C5 G5 G5 | A5 A5 G5:2 | F5:1 F5 E5 E5 | D5 D5 C5:2 | G5:1 G5 F5 F5 | E5 E5 D5:2 | G5:1 G5 F5 F5 | E5 E5 D5:2 | C5:1 C5 G5 G5 | A5 A5 G5:2 | F5:1 F5 E5 E5 | D5 D5 C5:2",
  }),
  tune({
    slug: "jingle-bells",
    title: "Jingle Bells",
    composer: "James Lord Pierpont (1857)",
    tonic: "C",
    meter: [4, 4],
    feel: "swing",
    tempo: 132,
    chords: "C | C | C | C | F | C | D7 | G7 | C | C | C | C | F | C | G7 | C",
    melody:
      "E5:1 E5 E5:2 | E5:1 E5 E5:2 | E5:1 G5 C5:1.5 D5:0.5 | E5:4 | F5:1 F5 F5:1.5 F5:0.5 | F5:1 E5 E5 E5:0.5 E5 | E5:1 D5 D5 E5 | D5:2 G5:2 | E5:1 E5 E5:2 | E5:1 E5 E5:2 | E5:1 G5 C5:1.5 D5:0.5 | E5:4 | F5:1 F5 F5 F5 | F5 E5 E5 E5:0.5 E5 | G5:1 G5 F5 D5 | C5:4",
  }),
  tune({
    slug: "ode-to-joy",
    title: "Ode to Joy",
    composer: "Ludwig van Beethoven (1824)",
    tonic: "C",
    meter: [4, 4],
    feel: "straight8",
    tempo: 100,
    chords: "C | G7 | C | G7 | C | G7 | C | G7 C | G7 C | G7 C | G7 | C G7 | C | G7 | C | G7 C",
    melody:
      "E5:1 E5 F5 G5 | G5 F5 E5 D5 | C5 C5 D5 E5 | E5:1.5 D5:0.5 D5:2 | E5:1 E5 F5 G5 | G5 F5 E5 D5 | C5 C5 D5 E5 | D5:1.5 C5:0.5 C5:2 | D5:1 D5 E5 C5 | D5:1 E5:0.5 F5 E5:1 C5 | D5:1 E5:0.5 F5 E5:1 D5 | C5 D5 G4:2 | E5:1 E5 F5 G5 | G5 F5 E5 D5 | C5 C5 D5 E5 | D5:1.5 C5:0.5 C5:2",
  }),
  tune({
    slug: "mary-had-a-little-lamb",
    title: "Mary Had a Little Lamb",
    composer: "Lowell Mason (1830)",
    tonic: "C",
    meter: [4, 4],
    feel: "straight8",
    tempo: 104,
    chords: "C | C | G7 | C | C | C | G7 | C",
    melody: "E5:1 D5 C5 D5 | E5 E5 E5:2 | D5:1 D5 D5:2 | E5:1 G5 G5:2 | E5:1 D5 C5 D5 | E5 E5 E5 E5 | D5 D5 E5 D5 | C5:4",
  }),
  tune({
    slug: "auld-lang-syne",
    title: "Auld Lang Syne",
    composer: "Scottish folk melody",
    tonic: "F",
    meter: [4, 4],
    feel: "ballad",
    tempo: 84,
    chords: "F | F | C7 | F | Bb | F | C7 | Bb C7 | F | F | C7 | F | Bb | F | C7 | Bb C7 | F",
    melody:
      "r:3 C4:1 | F4:1.5 F4:0.5 F4:1 A4 | G4:1.5 F4:0.5 G4:1 A4 | F4:1.5 F4:0.5 A4:1 C5 | D5:3 D5:1 | C5:1.5 A4:0.5 A4:1 F4 | G4:1.5 F4:0.5 G4:1 A4 | F4:1.5 D4:0.5 D4:1 C4 | F4:3 D5:1 | C5:1.5 A4:0.5 A4:1 F4 | G4:1.5 F4:0.5 G4:1 D5 | C5:1.5 A4:0.5 A4:1 C5 | D5:3 F5:1 | C5:1.5 A4:0.5 A4:1 F4 | G4:1.5 F4:0.5 G4:1 A4 | F4:1.5 D4:0.5 D4:1 C4 | F4:4",
  }),
  tune({
    slug: "frere-jacques",
    title: "Frère Jacques",
    composer: "French folk round",
    tonic: "C",
    meter: [4, 4],
    feel: "straight8",
    tempo: 104,
    chords: "C | Am | F | C | C | C | C | C",
    melody:
      "C5:1 D5 E5 C5 | C5 D5 E5 C5 | E5 F5 G5:2 | E5:1 F5 G5:2 | G5:0.5 A5 G5 F5 E5:1 C5 | G5:0.5 A5 G5 F5 E5:1 C5 | C5 G4 C5:2 | C5:1 G4 C5:2",
  }),
  tune({
    slug: "happy-birthday",
    title: "Happy Birthday",
    composer: "Mildred and Patty Hill (1893)",
    tonic: "C",
    meter: [3, 4],
    feel: "waltz",
    tempo: 112,
    chords: "C | C | G7 | G7 | C | C7 | F | C:2 G7:1 | C",
    melody: "r:2 G4:0.75 G4:0.25 | A4:1 G4 C5 | B4:2 G4:0.75 G4:0.25 | A4:1 G4 D5 | C5:2 G4:0.75 G4:0.25 | G5:1 E5 C5 | B4 A4 F5:0.75 F5:0.25 | E5:1 C5 D5 | C5:3",
  }),
  tune({
    slug: "row-row-row-your-boat",
    title: "Row, Row, Row Your Boat",
    composer: "Traditional (1852)",
    tonic: "C",
    meter: [4, 4],
    feel: "straight8",
    tempo: 88,
    chords: "C | C | C | G7 C",
    melody:
      "C5:1 C5 C5:2/3 D5:1/3 E5:1 | E5:2/3 D5:1/3 E5:2/3 F5:1/3 G5:2 | C6:1/3 C6 C6 G5 G5 G5 E5 E5 E5 C5 C5 C5 | G5:2/3 F5:1/3 E5:2/3 D5:1/3 C5:2",
  }),
  tune({
    slug: "when-the-saints",
    title: "When the Saints Go Marching In",
    composer: "Traditional spiritual",
    tonic: "C",
    meter: [4, 4],
    feel: "swing",
    tempo: 152,
    chords: "C | C | C | C | C | C | C | G7 | C | C7 | F | F | C | C | G7 | C",
    melody:
      "r:1 C5 E5 F5 | G5:4 | r:1 C5 E5 F5 | G5:4 | r:1 C5 E5 F5 | G5:2 E5:2 | C5:2 E5:2 | D5:4 | r:1 E5 E5 D5 | C5:3 C5:1 | E5:2 G5:2 | G5:1 F5:3 | r:1 E5 F5 G5 | E5:2 C5:2 | D5:2 D5:2 | C5:4",
  }),
  tune({
    slug: "silent-night",
    title: "Silent Night",
    composer: "Franz Xaver Gruber (1818)",
    tonic: "C",
    meter: [3, 4],
    feel: "waltz",
    tempo: 76,
    chords: "C | C | C | C | G7 | G7 | C | C | F | F | C | C | F | F | C | C | G7 | G7 | C | C | C | G7 | C | C",
    melody:
      "G4:1.5 A4:0.5 G4:1 | E4:3 | G4:1.5 A4:0.5 G4:1 | E4:3 | D5:2 D5:1 | B4:3 | C5:2 C5:1 | G4:3 | A4:2 A4:1 | C5:1.5 B4:0.5 A4:1 | G4:1.5 A4:0.5 G4:1 | E4:3 | A4:2 A4:1 | C5:1.5 B4:0.5 A4:1 | G4:1.5 A4:0.5 G4:1 | E4:3 | D5:2 D5:1 | F5:1.5 D5:0.5 B4:1 | C5:3 | E5:3 | C5:1.5 G4:0.5 E4:1 | G4:1.5 F4:0.5 D4:1 | C4:3 | C4:3",
  }),
  tune({
    slug: "amazing-grace",
    title: "Amazing Grace",
    composer: "Melody “New Britain” (1829)",
    tonic: "C",
    meter: [3, 4],
    feel: "waltz",
    tempo: 80,
    chords: "C | C | C7 | F | C | C | Am | G | G7 | C | C7 | F | C | C | G7 | C | C",
    melody:
      "r:2 G4:1 | C5:2 E5:0.5 C5 | E5:2 D5:1 | C5:2 A4:1 | G4:2 G4:1 | C5:2 E5:0.5 C5 | E5:2 D5:1 | G5:3 | G5:2 E5:1 | G5:2 E5:0.5 C5 | E5:2 D5:1 | C5:2 A4:1 | G4:2 G4:1 | C5:2 E5:0.5 C5 | E5:2 D5:1 | C5:3 | C5:3",
  }),
  tune({
    slug: "london-bridge",
    title: "London Bridge Is Falling Down",
    composer: "Traditional nursery rhyme",
    tonic: "C",
    meter: [4, 4],
    feel: "straight8",
    tempo: 108,
    chords: "C | C | G7 | C | C | C | G7 | C",
    melody: "G5:1.5 A5:0.5 G5:1 F5 | E5 F5 G5:2 | D5:1 E5 F5:2 | E5:1 F5 G5:2 | G5:1.5 A5:0.5 G5:1 F5 | E5 F5 G5:2 | D5:2 G5:2 | E5:2 C5:2",
  }),
];

export const findMoodTune = (id: string) => MOOD_TUNES.find((t) => t.id === id);
