import { prettyNote, type DrillKeyWhy, type DrillView } from "@reharm/theory-core";

/** The 12-key drill's progress, from the session: `at` is 12 once it's finished; `done` is true for a key clean first time. */
type Drill = NonNullable<DrillView["lap"]>;

const WHY_TAG: Record<DrillKeyWhy, string> = { due: "due", weak: "missed before", new: "new", solid: "" };

/** The drill's 12 keys in order: ticked when done (✓✓ clean first time), the current one ringed, the rest tagged with why they're where they are. */
export function DrillRibbon({ drill, chord, style, onAgain, onStop }: { drill: Drill; chord: string; style: string; onAgain: () => void; onStop: () => void }) {
  const finished = drill.at >= 12;
  const clean = Object.values(drill.done).filter(Boolean).length;
  return (
    <section aria-label="12-key drill" className="space-y-2 rounded-lg border-2 border-dashed border-ink-soft p-2 font-hand">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-marker">
          {finished ? `All 12 keys done: ${clean} clean first time.` : `12-key drill · ${style} · key ${drill.at + 1} of 12: ${chord}`}
        </span>
        <span className="text-sm text-ink-soft">{finished ? "Each key is filed in the passport." : "Due keys and keys you've missed come first."}</span>
        <span className="ml-auto flex gap-3 font-marker text-sm">
          {finished && (
            <button type="button" onClick={onAgain} className="cursor-pointer underline">
              Drill again
            </button>
          )}
          <button type="button" onClick={onStop} className="cursor-pointer text-ink-soft underline">
            {finished ? "Done" : "Stop drill"}
          </button>
        </span>
      </p>
      <ol className="flex flex-wrap gap-1.5">
        {drill.keys.map(({ key, why }, i) => {
          const result = drill.done[key];
          const here = i === drill.at;
          return (
            <li
              key={key}
              aria-current={here || undefined}
              aria-label={`${prettyNote(key)}: ${result === undefined ? (here ? "playing now" : WHY_TAG[why] || "solid") : result ? "clean" : "done, with a miss"}`}
              className={`rounded-full border-2 px-2 py-0.5 text-sm ${here ? "border-pen font-marker" : result !== undefined ? "border-ink bg-paper-shade" : "border-dashed border-ink-faint"}`}
            >
              <span className="font-marker">{prettyNote(key)}</span>
              {result !== undefined ? <span className="ml-1">{result ? "✓✓" : "✓"}</span> : WHY_TAG[why] && <span className="ml-1 text-xs text-ink-soft">{WHY_TAG[why]}</span>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
