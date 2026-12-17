/*
 * Study on a phone: the lead sheet (two bars a line) is about 1,000 px tall, which pushed the
 * first move card 2+ screens down. Folded, it draws bars 1–4 and a "Show all N bars" button.
 * It opens on its own whenever there's something to see past bar 4: the band is playing (the
 * playhead walks the whole form), or you opened a move or a chord out there.
 */

/** Bars a folded lead sheet draws: two systems of two. */
export const FOLD_BARS = 4;

export interface FoldInput {
  /** Phone-width layout (`useNarrow`). Wider screens never fold. */
  narrow: boolean;
  /** Bars in the form. */
  bars: number;
  /** The player pressed "Show all N bars". */
  open: boolean;
  /** The band is playing. */
  playing: boolean;
  /** The last bar of what the player chose to look at (an opened move, the chord cursor), if anything. */
  focusBar: number | null;
}

/** Folding hides at least a line: a 6-bar tune keeps all its bars. */
export const foldable = ({ narrow, bars }: Pick<FoldInput, "narrow" | "bars">) => narrow && bars > FOLD_BARS + 2;

/** Something past the fold needs the whole sheet, so the fold button has nothing to do. */
export const forcedOpen = ({ playing, focusBar }: Pick<FoldInput, "playing" | "focusBar">) =>
  playing || (focusBar != null && focusBar > FOLD_BARS);

/**
 * The bars the lead sheet draws. Folded and playing, it stays folded and follows the band: the
 * line being played and the next one, moving on a line at a time (the last window ends on the
 * last bar). "Show all" or a move opened past the fold still shows everything.
 */
export function sheetWindow(f: FoldInput & { playBar: number | null }): { first: number; last: number } {
  const all = { first: 1, last: f.bars };
  if (!foldable(f) || f.open) return all;
  if (f.playing && f.playBar != null) {
    const perLine = FOLD_BARS / 2;
    const lineStart = Math.floor((f.playBar - 1) / perLine) * perLine + 1;
    const first = Math.max(1, Math.min(lineStart, f.bars - FOLD_BARS + 1));
    return { first, last: Math.min(f.bars, first + FOLD_BARS - 1) };
  }
  if (forcedOpen({ playing: false, focusBar: f.focusBar })) return all;
  return { first: 1, last: FOLD_BARS };
}

/** The fold button has something to do: nothing opened past the fold (playing keeps it on offer). */
export const foldButtonShown = (f: FoldInput) => foldable(f) && !forcedOpen({ playing: false, focusBar: f.focusBar });

/** The last bar the lead sheet draws (the Hidden Line overlay, which always starts at bar 1). */
export function lastShownBar(f: FoldInput): number {
  if (!foldable(f) || f.open || forcedOpen(f)) return f.bars;
  return FOLD_BARS;
}
