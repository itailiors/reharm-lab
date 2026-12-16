import { useState } from "react";
import type { TuneSummary, TypedChart } from "@reharm/theory-core";
import { SketchBox } from "../../design/rough";
import { paper, seedOf } from "../../design/tokens";
import { weekStreak, type MyVersion } from "../../library/myVersions";
import { TypeChanges } from "./TypeChanges";

interface Props {
  /** The tune on the stand now (staying on it closes the card). */
  currentId: string;
  currentTitle: string;
  /** Your kept versions, newest first. */
  versions: readonly MyVersion[];
  /** The library's tunes, or null while they load (or if the library can't be reached). */
  tunes: readonly TuneSummary[] | null;
  onOpen: (id: string) => void;
  onSetlist: () => void;
  onImport: () => void;
  /** Save changes typed on the card and put the tune on the stand (rejects with a readable message). */
  onTyped: (chart: TypedChart) => Promise<void>;
  onDismiss: () => void;
}

const MAX_VERSIONS_SHOWN = 4;
const MAX_TUNES_SHOWN = 6;

/**
 * The front door (vision: "What Reharm Lab should be"): a returning visit starts from the tune
 * you're working on. Your kept versions come first, then a few tunes from the library, then the
 * setlist, the iReal import and typing the changes yourself. Staying on the tune that's already up
 * just closes the card.
 */
export function StartCard({ currentId, currentTitle, versions, tunes, onOpen, onSetlist, onImport, onTyped, onDismiss }: Props) {
  const [allMine, setAllMine] = useState(false);
  const [typing, setTyping] = useState(false);
  const mine = allMine ? versions : versions.slice(0, MAX_VERSIONS_SHOWN);
  const mineIds = new Set(versions.map((v) => v.tuneId));
  const others = (tunes ?? []).filter((t) => !mineIds.has(t.id)).slice(0, MAX_TUNES_SHOWN);

  const streak = weekStreak(versions, Date.now());
  const chip = "tap-lg cursor-pointer rounded-full border-2 border-ink px-3 font-marker hover:-rotate-1 hover:bg-paper-shade";

  return (
    <SketchBox seed={seedOf("start-card")} strokeWidth={2} fill={paper.light} className="mb-5">
      <section data-start-card aria-labelledby="start-card-h" className="px-4 py-4 sm:px-5 md:px-7">
        <h2 id="start-card-h" className="font-marker text-xl font-bold leading-tight md:text-2xl">
          What are you working on?
        </h2>
        <p className="mt-1 max-w-[60ch] text-sm text-ink-soft md:text-base">
          Pick a tune and turn the dial. When it sounds like you, keep it as your version.
        </p>

        {mine.length > 0 && (
          <div className="mt-3">
            <h3 className="font-hand text-sm text-ink-soft">
              Tunes you've made yours · {versions.length}
              {streak >= 2 && <span data-start-streak={streak}> · {streak} weeks in a row</span>}
            </h3>
            <ul className="mt-1 flex flex-wrap gap-2">
              {mine.map((v) => (
                <li key={v.tuneId}>
                  <button type="button" data-start-version={v.tuneId} onClick={() => onOpen(v.tuneId)} className={`${chip} bg-paper`}>
                    📌 {v.title}
                    <span className="ml-2 font-hand text-sm text-ink-soft">
                      {v.moves} move{v.moves === 1 ? "" : "s"}
                    </span>
                  </button>
                </li>
              ))}
              {versions.length > mine.length && (
                <li>
                  <button type="button" data-start-all-versions onClick={() => setAllMine(true)} className={`${chip} border-dashed text-ink-soft`}>
                    Show all {versions.length}
                  </button>
                </li>
              )}
            </ul>
          </div>
        )}

        {others.length > 0 && (
          <div className="mt-3">
            <h3 className="font-hand text-sm text-ink-soft">{mine.length > 0 ? "Or start another" : "Start with one of these"}</h3>
            <ul className="mt-1 flex flex-wrap gap-2">
              {others.map((t) => (
                <li key={t.id}>
                  <button type="button" data-start-tune={t.id} onClick={() => onOpen(t.id)} className={chip}>
                    {t.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {typing ? (
          <TypeChanges onSubmit={onTyped} onCancel={() => setTyping(false)} />
        ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={onImport} className={`${chip} bg-ink text-paper-light hover:bg-ink`}>
            Bring a chart from iReal Pro
          </button>
          <button type="button" data-start-type onClick={() => setTyping(true)} className={chip}>
            ✍ Type the changes
          </button>
          <button type="button" onClick={onSetlist} className={chip}>
            📚 Whole setlist
          </button>
          <button
            type="button"
            data-start-stay={currentId}
            onClick={onDismiss}
            className="cursor-pointer font-marker text-sm text-ink-soft underline decoration-dotted hover:text-ink pointer-coarse:min-h-11"
          >
            Stay on {currentTitle}
          </button>
        </div>
        )}
      </section>
    </SketchBox>
  );
}
