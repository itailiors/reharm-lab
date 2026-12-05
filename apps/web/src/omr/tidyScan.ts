/*
 * What the music reader hands back is a first draft, and it can be wrong in ways that move every
 * later bar: a clef-only measure at the start of the page, a short first measure that is really the
 * pickup, a tied note merged across a barline. This tidies the structure so bars land where the chart
 * expects them, and says which bars don't hold the bar length so the player checks them first.
 * It works on the MusicXML text the reader writes (one part, one measure per bar).
 */

export interface ScanBar {
  /** The bar's number in the chart (1 = the first full bar; a pickup is not counted). */
  bar: number;
  beats: number;
}

export interface TidyScan {
  xml: string;
  bars: ScanBar[];
  /** Bars whose length isn't the meter's: a missed note, a merged tie, a wrong rhythm. */
  flagged: ScanBar[];
  /** Beats in a pickup measure before bar 1 (0 when there is none). */
  pickup: number;
  /** Measures dropped because they held no notes or rests. */
  emptied: number;
}

const EPS = 1e-3;
const MEASURE = /<measure\b[^>]*>[\s\S]*?<\/measure>/g;
const NOTE = /<note\b[\s\S]*?<\/note>/g;

/** Quarter-note beats the measure's first voice fills, and whether it holds anything at all. */
function measureBeats(m: string, divisions: number): { beats: number; empty: boolean } {
  let sum = 0;
  let voice: string | undefined;
  let any = false;
  for (const [n] of m.matchAll(NOTE)) {
    any = true;
    if (/<chord\s*\/>/.test(n)) continue;
    const v = /<voice>([^<]*)<\/voice>/.exec(n)?.[1];
    voice ??= v;
    if (v !== voice) continue;
    sum += Number(/<duration>\s*(\d+(?:\.\d+)?)\s*<\/duration>/.exec(n)?.[1] ?? 0);
  }
  return { beats: sum / divisions, empty: !any };
}

const round = (x: number) => Math.round(x * 1000) / 1000;

/**
 * Tidy the reader's MusicXML for a chart with `beatsPerBar` quarter-note beats a bar and `chartBars` bars.
 * A fake book often writes the pickup as a bar of its own, rests and all: when there is one measure more
 * than the chart has bars, the first is that pickup.
 */
export function tidyScan(xml: string, beatsPerBar: number, chartBars = 0): TidyScan {
  const blocks = xml.match(MEASURE) ?? [];
  const firstBlock = blocks.at(0);
  const lastBlock = blocks.at(-1);
  if (firstBlock === undefined || lastBlock === undefined) return { xml, bars: [], flagged: [], pickup: 0, emptied: 0 };
  const head = xml.slice(0, xml.indexOf(firstBlock));
  const tail = xml.slice(xml.lastIndexOf(lastBlock) + lastBlock.length);
  let divisions = Number(/<divisions>\s*(\d+)\s*<\/divisions>/.exec(xml)?.[1] ?? 1);

  const kept: { text: string; beats: number }[] = [];
  let emptied = 0;
  for (const block of blocks) {
    divisions = Number(/<divisions>\s*(\d+)\s*<\/divisions>/.exec(block)?.[1] ?? divisions);
    const { beats, empty } = measureBeats(block, divisions);
    if (empty) {
      emptied++;
      continue;
    }
    kept.push({ text: block, beats: round(beats) });
  }
  if (kept.length === 0) return { xml, bars: [], flagged: [], pickup: 0, emptied };

  // a short first measure is the pickup; MusicXML marks that as implicit and numbers it 0
  const short = kept[0].beats < beatsPerBar - EPS && kept.length > 1;
  const wholeBarPickup = chartBars > 0 && kept.length === chartBars + 1;
  const pickup = short || wholeBarPickup ? kept[0].beats : 0;
  const text = kept.map((k, i) => {
    const isPickup = i === 0 && pickup > 0;
    const n = isPickup ? 0 : i + (pickup > 0 ? 0 : 1);
    let t = k.text.replace(/^<measure\b[^>]*>/, isPickup ? `<measure number="0" implicit="yes">` : `<measure number="${n}">`);
    // a dropped empty measure may have held the divisions, clef, key and time: the first kept measure needs them
    if (i === 0 && !/<divisions>/.test(t)) {
      const attrs = /<attributes>[\s\S]*?<\/attributes>/.exec(xml)?.[0];
      if (attrs) t = t.replace(/^(<measure\b[^>]*>)/, `$1${attrs}`);
    }
    return t;
  });

  const body = kept.slice(pickup > 0 ? 1 : 0);
  const bars = body.map((k, i) => ({ bar: i + 1, beats: k.beats }));
  return {
    xml: head + text.join("\n") + tail,
    bars,
    flagged: bars.filter((b) => Math.abs(b.beats - beatsPerBar) > EPS),
    pickup,
    emptied,
  };
}
