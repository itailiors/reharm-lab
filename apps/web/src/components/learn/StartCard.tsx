import { useEffect, useState } from "react";
import { BUNDLED_TUNES, type ShelfTune, type TuneSummary, type TypedChart } from "@reharm/theory-core";
import { SketchBox } from "../../design/rough";
import { paper, seedOf } from "../../design/tokens";
import { weekStreak, type MyVersion } from "../../library/myVersions";
import { BringATune, type BringWay } from "./BringATune";
import { TuneShelf } from "./TuneShelf";
import { TypeChanges } from "./TypeChanges";

interface Props {
  /** The tune on the stand now (staying on it closes the card). */
  currentId: string;
  currentTitle: string;
  /** Your kept versions, newest first. */
  versions: readonly MyVersion[];
  /** The library's tunes, or null while they load (or if the library can't be reached). */
  tunes: readonly TuneSummary[] | null;
  /** The tune shelf, easy to advanced, or null while it loads. */
  shelf: readonly ShelfTune[] | null;
  onOpen: (id: string) => void;
  /** Open a tune from the shelf: at the dial level whose moves the shelf names. */
  onOpenShelf: (id: string) => void;
  onSetlist: () => void;
  onImport: () => void;
  /** Save changes typed on the card and put the tune on the stand (rejects with a readable message). */
  onTyped: (chart: TypedChart) => Promise<void>;
  /** The melody entry for the tune on the stand (left out when it can't take one). */
  melody?: { has: boolean; onOpen: () => void };
  /** A way in chosen in the setlist drawer's "Bring a tune" (a new `at` each pick). */
  startWay?: { way: BringWay; at: number } | null;
  onDismiss: () => void;
}

const MAX_VERSIONS_SHOWN = 4;
const MAX_TUNES_SHOWN = 6;
const BUNDLED_IDS = new Set(BUNDLED_TUNES.map((t) => t.id));

/**
 * The front door (vision: "What Reharm Lab should be"): a returning visit starts from the tune
 * you're working on. Your kept versions come first, then the tune shelf (next tune, easy to
 * advanced), then a few of your own tunes from the library, then every way to bring a tune of your
 * own (`BringATune`), then the setlist. Staying on the tune that's already up just closes the card.
 */
export function StartCard({ currentId, currentTitle, versions, tunes, shelf, onOpen, onOpenShelf, onSetlist, onImport, onTyped, melody, startWay, onDismiss }: Props) {
  const [allMine, setAllMine] = useState(false);
  const [way, setWay] = useState<BringWay | null>(startWay?.way ?? null);
  // a pick in the drawer while the card is up: a page goes into the open box (it asks before
  // replacing typed chords); "Type the changes" leaves an open box, and what's in it, alone
  useEffect(() => {
    if (!startWay) return;
    setWay((w) => (w && startWay.way.kind === "type" ? w : startWay.way));
  }, [startWay]);
  const mine = allMine ? versions : versions.slice(0, MAX_VERSIONS_SHOWN);
  const mineIds = new Set(versions.map((v) => v.tuneId));
  // The shelf offers the bundled tunes (it loads a moment later; leaving them out from the start
  // keeps this row from jumping): the library row is for the rest, your own tunes.
  const others = (tunes ?? []).filter((t) => !mineIds.has(t.id) && !BUNDLED_IDS.has(t.id)).slice(0, MAX_TUNES_SHOWN);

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

        {shelf && shelf.length > 0 && <TuneShelf shelf={shelf} kept={mineIds} onOpen={onOpenShelf} chip={chip} />}

        {others.length > 0 && (
          <div className="mt-3">
            <h3 className="font-hand text-sm text-ink-soft">From your library</h3>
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

        {way ? (
          <TypeChanges onSubmit={onTyped} onCancel={() => setWay(null)} initialPage={way.kind === "page" ? way.file : undefined} />
        ) : (
          <div className="mt-4">
            <h3 className="font-hand text-sm text-ink-soft">Bring a tune of your own</h3>
            <BringATune onIReal={onImport} onWay={setWay} melodyFor={melody && { title: currentTitle, ...melody }} chip={chip} />
          </div>
        )}
        {!way && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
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
