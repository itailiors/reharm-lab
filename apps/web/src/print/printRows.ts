import { prettySymbol, symbol, type ChordEvent, type ReharmMove } from "@reharm/theory-core";

/** Beats from the top of the tune, the same count as a move's `spanBeats`. */
const beatOf = (c: ChordEvent, bpb: number) => (c.at.bar - 1) * bpb + (c.at.beat - 1);

const inSpan = (c: ChordEvent, m: ReharmMove, bpb: number) => {
  const b = beatOf(c, bpb);
  return b >= m.spanBeats.start && b < m.spanBeats.end;
};

/**
 * The tune's own chords that the moves replaced: the ones under a move's span with no chord of the
 * same name at the same spot in the reharm. The printed sheet writes them small above the reharm.
 */
export function replacedOriginals(original: ChordEvent[], realized: ChordEvent[], moves: ReharmMove[], bpb: number): ChordEvent[] {
  const kept = new Set(realized.map((c) => `${beatOf(c, bpb)}|${symbol(c)}`));
  return original.filter((c) => moves.some((m) => inSpan(c, m, bpb)) && !kept.has(`${beatOf(c, bpb)}|${symbol(c)}`));
}

interface MoveRow {
  id: string;
  bars: string;
  title: string;
  was: string;
  now: string;
  summary: string;
}

/** One printed line per move, in the order they come in the tune: where, what it was, what it is now. */
export function moveRows(original: ChordEvent[], realized: ChordEvent[], moves: ReharmMove[], bpb: number): MoveRow[] {
  const names = (cs: ChordEvent[], m: ReharmMove) =>
    cs
      .filter((c) => inSpan(c, m, bpb))
      .map((c) => prettySymbol(symbol(c)))
      .join("  ");
  return [...moves]
    .sort((a, b) => a.spanBeats.start - b.spanBeats.start)
    .map((m) => {
      const from = Math.floor(m.spanBeats.start / bpb) + 1;
      const to = Math.ceil(m.spanBeats.end / bpb);
      return {
        id: m.id,
        bars: from === to ? `Bar ${from}` : `Bars ${from}–${to}`,
        title: m.title,
        was: names(original, m),
        now: names(realized, m),
        summary: m.text.summary,
      };
    });
}
