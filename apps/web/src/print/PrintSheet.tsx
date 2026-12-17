import { formBars, levelEntry, type ChordEvent, type ReharmMove, type Tune } from "@reharm/theory-core";
import { createPortal } from "react-dom";
import { LeadSheet } from "../components/LeadSheet";
import { CATEGORY_LABEL, CATEGORY_WASH } from "../design/tokens";
import { moveRows, replacedOriginals } from "./printRows";

interface Props {
  tune: Tune;
  original: ChordEvent[];
  realized: ChordEvent[];
  moves: ReharmMove[];
  /** The dial's level: its meaning is printed, since "Level 2" alone means nothing on paper. */
  level: number;
  /** The player's tempo, which the engraved "♩ =" shows instead of the chart's own. */
  tempo: number;
  /** "Sad · Level 2 · in C · 120 bpm": the same line the play prompt shows. */
  detail: string;
  /** Chords a mood changed (Same Tune, New Mood), underlined in red as on screen. */
  marked?: ReadonlySet<string>;
}

/** Bars per printed drawing: 8 lines of 4, a 32-bar standard on one page. */
const BARS_PER_PAGE = 32;
const pages = (bars: number) => Array.from({ length: Math.ceil(bars / BARS_PER_PAGE) }, (_, i) => [i * BARS_PER_PAGE + 1, Math.min(bars, (i + 1) * BARS_PER_PAGE)] as const);

/**
 * The page "Print or save as PDF" prints: the whole form engraved with the reharm, the chords it
 * replaced written small above it, and a line per move. Only mounted while printing; the screen app
 * is hidden by `@media print` in index.css.
 */
export function PrintSheet({ tune, original, realized, moves, level, tempo, detail, marked }: Props) {
  const bpb = tune.meter[0];
  const categories = [...new Set(moves.map((m) => m.category))];
  const rows = moveRows(original, realized, moves, bpb);
  const was = replacedOriginals(original, realized, moves, bpb);
  return createPortal(
    <article className="print-sheet text-ink" aria-label={`${tune.title}, printable lead sheet`}>
      <header className="flex items-baseline justify-between gap-6 border-b-2 border-ink pb-1">
        <h1 className="font-marker text-3xl font-bold">{tune.title}</h1>
        <p className="font-hand text-sm">{[tune.composer, detail].filter(Boolean).join(" · ")}</p>
      </header>
      <p className="mt-1 flex justify-between gap-6 font-hand text-sm text-ink-soft">
        <span>
          {level > 0 && `Level ${level}, ${levelEntry(level)!.gloss} `}
          {moves.length > 0 && `${moves.length} move${moves.length === 1 ? "" : "s"}; the small chords over a move are the ones it replaced. `}
          {marked && marked.size > 0 && "Red underline: a chord the mood changed."}
        </span>
        <span className="shrink-0">Made in Reharm Lab</span>
      </p>
      {categories.length > 0 && (
        <p className="mt-1 flex flex-wrap gap-4 font-hand text-sm text-ink-soft">
          {categories.map((c) => (
            <span key={c} className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-6 rounded-sm opacity-70" style={{ background: CATEGORY_WASH[c] }} />
              {CATEGORY_LABEL[c]}
            </span>
          ))}
        </p>
      )}
      {pages(formBars(tune)).map(([first, last]) => (
        // a drawing can't split across pages: 32 bars at most per drawing, each shrunk to fit its page
        <div key={first} className={first === 1 ? "print-first mt-1" : "print-next"}>
          <LeadSheet tune={{ ...tune, tempo }} chords={realized} moves={moves} originals={was} marked={marked} onSelect={() => {}} firstBar={first} lastBar={last} perSystem={4} continued={first > 1} />
        </div>
      ))}
      {rows.length > 0 && (
        <section className="mt-3">
          <h2 className="font-marker text-lg font-bold break-after-avoid">The moves</h2>
          <ol className="mt-1 list-decimal pl-6 text-sm">
            {rows.map((r) => (
              <li key={r.id} className="break-inside-avoid py-0.5">
                <span className="font-marker font-bold">{r.bars}: {r.title}.</span> <span className="font-marker">{r.was}</span> → <span className="font-marker font-bold">{r.now}</span>
                <span className="block text-ink-soft">{r.summary}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>,
    document.body,
  );
}
