import type { ReharmMove } from "@reharm/theory-core";

/*
 * One move at a time. The right panel shows the selected move; this bar steps to the previous or
 * next one (in bar order) and flips to the full list. It sits at the top of the panel, so stepping
 * never means scrolling: the card changes under your thumb.
 */

interface Props {
  /** The pathway's moves, in bar order. */
  moves: ReharmMove[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
  showAll: boolean;
  onShowAll: (all: boolean) => void;
}

const stepBtn =
  "tap-lg flex min-w-11 cursor-pointer items-center justify-center rounded-full border-2 border-ink px-3 font-marker text-lg hover:bg-paper-shade disabled:cursor-default disabled:border-ink-faint disabled:text-ink-faint disabled:hover:bg-transparent";

export function MovePager({ moves, selectedId, onSelect, showAll, onShowAll }: Props) {
  const at = Math.max(0, moves.findIndex((m) => m.id === selectedId));
  const current = moves[at];
  if (!current) return null;
  const go = (to: number) => moves[to] && onSelect(moves[to].id);

  return (
    <nav aria-label="Moves" data-move-pager className="flex flex-wrap items-center gap-2">
      {!showAll && (
        <>
          <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous move (←)" title="Previous move (←)" className={stepBtn}>
            ‹
          </button>
          <span aria-live="polite" className="min-w-0 flex-1 text-center font-marker">
            Move {at + 1} of {moves.length}
          </span>
          <button type="button" onClick={() => go(at + 1)} disabled={at === moves.length - 1} aria-label="Next move (→)" title="Next move (→)" className={stepBtn}>
            ›
          </button>
        </>
      )}
      {showAll && <span className="flex-1 font-marker">All {moves.length} moves</span>}
      {moves.length > 1 && (
        <button
          type="button"
          aria-pressed={showAll}
          onClick={() => onShowAll(!showAll)}
          className="tap-lg cursor-pointer rounded-full border-2 border-dashed border-ink-soft px-3 font-marker text-sm text-ink-soft hover:border-ink hover:text-ink"
        >
          {showAll ? "One at a time" : "Show all"}
        </button>
      )}
    </nav>
  );
}
