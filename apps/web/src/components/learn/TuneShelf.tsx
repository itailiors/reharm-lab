import { nextOnShelf, type ShelfStep, type ShelfTune } from "@reharm/theory-core";
import { useState } from "react";

interface Props {
  shelf: readonly ShelfTune[];
  /** Ids of the tunes you've kept a version of. */
  kept: ReadonlySet<string>;
  onOpen: (id: string) => void;
  /** The start card's chip classes, so the shelf matches the rest of the card. */
  chip: string;
}

const STEPS: { step: ShelfStep; label: string }[] = [
  { step: "easy", label: "Easy" },
  { step: "medium", label: "Medium" },
  { step: "advanced", label: "Advanced" },
];

/** "Secondary ii–V, Tritone substitution" → "secondary ii–V and tritone substitution". */
const words = (names: readonly string[]) => {
  const low = names.map((n) => n.charAt(0).toLowerCase() + n.slice(1));
  return low.length > 1 ? `${low.slice(0, -1).join(", ")} and ${low[low.length - 1]}` : (low[0] ?? "");
};

/**
 * The tune shelf (Duet backlog item 8): for people who want to be told what's next. The next tune
 * is the easiest one you haven't kept a version of, with the moves it brings in; the whole shelf,
 * easy to advanced, is one tap away. The order and the moves come from theory-core's `tuneShelf`.
 */
export function TuneShelf({ shelf, kept, onOpen, chip }: Props) {
  const [open, setOpen] = useState(false);
  const next = nextOnShelf(shelf, kept);
  const done = shelf.filter((t) => kept.has(t.id)).length;

  return (
    <div data-shelf className="mt-3">
      <h3 className="font-hand text-sm text-ink-soft">
        {next ? `Next on the shelf · ${next.step}` : "The shelf"}
        {done > 0 && (
          <span data-shelf-done={done}>
            {" "}
            · {done} of {shelf.length} made yours
          </span>
        )}
      </h3>
      {next ? (
        <button
          type="button"
          data-shelf-next={next.id}
          onClick={() => onOpen(next.id)}
          className="tap-lg mt-1 flex cursor-pointer flex-col items-start rounded-2xl border-2 border-ink bg-paper px-3 py-1.5 text-left hover:-rotate-1 hover:bg-paper-shade"
        >
          <span data-shelf-next-title className="font-marker">
            {next.title}
          </span>
          {next.teaches.length > 0 && (
            <span className="font-hand text-sm text-ink-soft">
              {next.brings.length > 0 ? `New here: ${words(next.brings)}` : `More practice with ${words(next.teaches)}`}
            </span>
          )}
        </button>
      ) : (
        <p className="mt-1 font-hand text-sm text-ink-soft">You've kept a version of every tune on the shelf.</p>
      )}

      <button
        type="button"
        aria-expanded={open}
        aria-controls="shelf-list"
        onClick={() => setOpen((o) => !o)}
        className="mt-2 cursor-pointer font-marker text-sm text-ink-soft underline decoration-dotted hover:text-ink pointer-coarse:min-h-11"
      >
        {open ? "Hide the shelf" : `All ${shelf.length} tunes, easy to advanced`}
      </button>
      {open && (
        <ol id="shelf-list" className="mt-2 space-y-2">
          {STEPS.map(({ step, label }) => {
            const tunes = shelf.filter((t) => t.step === step);
            if (!tunes.length) return null;
            return (
              <li key={step} data-shelf-step={step}>
                <h4 className="font-hand text-sm text-ink-soft">{label}</h4>
                <ul className="mt-1 flex flex-wrap gap-2">
                  {tunes.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        data-shelf-tune={t.id}
                        data-kept={kept.has(t.id) || undefined}
                        onClick={() => onOpen(t.id)}
                        aria-label={[t.title, t.id === next?.id && "next", kept.has(t.id) && "made yours"]
                          .filter(Boolean)
                          .join(", ")}
                        title={t.teaches.length > 0 ? `Teaches ${words(t.teaches)}` : undefined}
                        className={chip}
                      >
                        {t.id === next?.id && (
                          <span aria-hidden="true" className="mr-1.5">
                            →
                          </span>
                        )}
                        {kept.has(t.id) && (
                          <span aria-hidden="true" className="mr-1.5">
                            ✓
                          </span>
                        )}
                        {t.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
