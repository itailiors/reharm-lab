import { prettyNote, prettySymbol, symbol, type Tune, type VoicingForm } from "@reharm/theory-core";

/**
 * The head as a lead sheet: lines of four numbered bars, read left to right like music, each line
 * on its own rule so the rows read as systems (not columns), a double bar at the end. Each chord
 * shows the melody note it's voiced under.
 */
export function HeadSheet({
  head,
  path,
  step,
  sounding,
  narrow,
  onPick,
}: {
  head: Tune;
  path: VoicingForm[];
  step: number;
  sounding: number | null;
  narrow: boolean;
  onPick: (i: number) => void;
}) {
  const bars = Math.max(...head.harmony.map((c) => c.at.bar));
  const lines = Array.from({ length: Math.ceil(bars / 4) }, (_, l) => [0, 1, 2, 3].map((j) => l * 4 + j + 1));
  const topName = (i: number) => prettyNote(path[i].notes[path[i].notes.length - 1].name);
  return (
    <div className="space-y-3" role="group" aria-label={`${head.title}, voiced with the melody on top`}>
      {lines.map((line) => (
        <ol key={line[0]} start={line[0]} className="grid grid-cols-4 border-b-2 border-ink">
          {line.map((bar, j) => {
            if (bar > bars) return <li key={bar} aria-hidden="true" />;
            const inBar = head.harmony.map((c, i) => ({ c, i })).filter(({ c }) => c.at.bar === bar);
            return (
              <li key={bar} className={`relative flex border-ink px-0.5 pt-5 ${j === 0 ? "border-l-2" : ""} ${bar === bars ? "border-r-4 border-double" : "border-r-2"}`}>
                <span aria-hidden="true" className="absolute top-0.5 left-1 font-marker text-sm leading-none text-ink-soft">
                  {bar}
                </span>
                {inBar.map(({ c, i }) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onPick(i)}
                    aria-current={i === step}
                    aria-label={`Bar ${bar}: ${prettySymbol(symbol(c))}, ${topName(i)} on top${path[i].fellBack ? ", close" : ""}`}
                    className={`min-w-0 flex-1 cursor-pointer rounded px-1 py-0.5 text-left ${i === step ? "bg-paper-shade font-bold shadow-[inset_0_-3px_0_var(--color-ink)]" : "hover:bg-paper-shade"} ${sounding === i ? "ring-2 ring-wash-mustard" : ""}`}
                  >
                    {/* a phone's two-chord bar is ~40px a chord: smaller symbol, and just "♪F" */}
                    <span className={`block font-marker leading-tight ${narrow ? (inBar.length > 1 ? "text-[0.7rem]" : "text-sm") : "text-lg"}`}>{prettySymbol(symbol(c))}</span>
                    <span className="block truncate font-hand text-xs text-ink-soft">
                      {narrow ? `♪${topName(i)}` : `${topName(i)} on top`}
                      {path[i].fellBack ? (narrow ? "*" : " · close") : ""}
                    </span>
                  </button>
                ))}
              </li>
            );
          })}
        </ol>
      ))}
    </div>
  );
}
