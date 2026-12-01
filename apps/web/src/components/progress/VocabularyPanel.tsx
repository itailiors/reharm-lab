import { chroma, conceptName, prettyNote, type CatchSummary } from "@reharm/theory-core";
import { useEffect, useState } from "react";
import { pen, wash } from "../../design/tokens";
import { fetchCatchSummary } from "../../library/catches";
import { FIFTHS } from "./KeyMatrix";

/**
 * "Your vocabulary" (docs/plans/harmony-catcher.md, 7f): the Harmony Catcher's fingerprint. Which of
 * the engine's moves you comp unasked, key by key round the circle of fifths, and the ones you never
 * have, each a click from its Coach drill. A tally, not a grade: catches never touch the schedule.
 */
export function VocabularyPanel({ onOpenConcept }: { onOpenConcept: (conceptId: string) => void }) {
  const [state, setState] = useState<{ data: CatchSummary | null; loading: boolean }>({ data: null, loading: true });

  useEffect(() => {
    let live = true;
    void fetchCatchSummary().then((data) => live && setState({ data, loading: false }));
    return () => {
      live = false;
    };
  }, []);

  const { data, loading } = state;
  if (loading) return <p className="font-marker text-ink-soft">Counting your catches…</p>;
  if (!data)
    return (
      <p className="rounded border-2 border-dashed px-4 py-3" style={{ borderColor: pen.red, color: pen.red }}>
        Can't reach your catches right now. They live in the API's database; start the API and this page fills in.
      </p>
    );

  const max = Math.max(1, ...data.cells.map((c) => c.count));
  const count = new Map(data.cells.map((c) => [`${c.ruleId}|${chroma(c.keyTonic)}`, c.count]));

  return (
    <div className="space-y-6">
      <p className="text-sm text-ink-soft">
        Turn on <span className="font-marker">🕵️ Catcher</span> in Practice and comp over the band: every move of the engine's you play without being asked is stamped and
        tallied here. It's a fingerprint, not a grade, so it never changes what's due.
      </p>
      {data.sample && (
        <p className="inline-block -rotate-1 rounded border-2 border-dashed px-2 text-sm" style={{ borderColor: pen.red, color: pen.red }}>
          Sample: a made-up player's catches, so you can see the page working. The demo doesn't keep yours.
        </p>
      )}

      <section aria-labelledby="vocab-grid-h" className="space-y-2">
        <h3 id="vocab-grid-h" className="font-marker text-xl uppercase">
          Moves you reach for
        </h3>
        {data.rules.length === 0 ? (
          <p className="text-ink-soft">Nothing caught yet. Comp over a tune in Practice with the Catcher on, and slip in a move the band isn't playing.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="border-separate border-spacing-1 text-sm">
              <caption className="sr-only">Catches per move and key, keys round the circle of fifths</caption>
              <thead>
                <tr>
                  <th scope="col" className="text-left font-hand text-xs uppercase tracking-wider text-ink-soft">
                    Move
                  </th>
                  {FIFTHS.map((k) => (
                    <th key={k} scope="col" className="w-9 font-marker">
                      {prettyNote(k)}
                    </th>
                  ))}
                  <th scope="col" className="pl-2 text-left font-hand text-xs uppercase tracking-wider text-ink-soft">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.rules.map((r) => (
                  <tr key={r.ruleId}>
                    <th scope="row" className="whitespace-nowrap pr-2 text-left font-marker font-normal">
                      {conceptName(r.ruleId)}
                    </th>
                    {FIFTHS.map((k) => {
                      const n = count.get(`${r.ruleId}|${chroma(k)}`) ?? 0;
                      return (
                        <td
                          key={k}
                          className={`h-9 w-9 rounded text-center ${n ? "border-2 border-ink font-marker" : "border border-dashed border-ink-faint text-ink-faint"}`}
                          style={n ? { background: `color-mix(in srgb, ${wash.mustard} ${Math.round(25 + (75 * n) / max)}%, transparent)` } : undefined}
                          aria-label={`${conceptName(r.ruleId)} in ${prettyNote(k)}: ${n ? `caught ${n}×` : "not caught"}`}
                        >
                          {n || "·"}
                        </td>
                      );
                    })}
                    <td className="pl-2 text-ink-soft">
                      {r.total} in {r.keys} key{r.keys === 1 ? "" : "s"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="vocab-never-h" className="space-y-2">
        <h3 id="vocab-never-h" className="font-marker text-xl uppercase">
          Never caught
        </h3>
        {data.neverCaught.length === 0 ? (
          <p className="text-ink-soft">Every move the engine knows has turned up in your comping at least once.</p>
        ) : (
          <>
            <p className="text-sm text-ink-soft">Moves that haven't turned up in your comping yet. Drill one in the Coach until it comes out on its own.</p>
            <ul className="flex flex-wrap gap-2">
              {data.neverCaught.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onOpenConcept(id)}
                    className="cursor-pointer rounded-full border-2 border-dashed border-ink px-3 py-0.5 font-marker text-sm hover:-rotate-1 hover:bg-paper-shade"
                  >
                    {conceptName(id)} →
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
