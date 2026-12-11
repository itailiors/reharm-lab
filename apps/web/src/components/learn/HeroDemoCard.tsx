import { prettyNote, prettySymbol, symbol } from "@reharm/theory-core";
import { SketchBox } from "../../design/rough";
import { CATEGORY_WASH, paper, seedOf } from "../../design/tokens";
import { HERO_PASSES, heroLabels, type HeroDemo, type HeroView } from "../../learn/heroDemo";
import { ChordName } from "../ChordName";

interface Props {
  hero: HeroDemo;
  /** The pass now sounding (0–3), or null before it starts and after it ends. */
  pass: number | null;
  /** The view now sounding while it runs. */
  sounding: HeroView;
  finished: boolean;
  /** The run has begun but the band is still loading its samples (no sound yet). */
  starting: boolean;
  onPlay: () => void;
  onStop: () => void;
  onDismiss: () => void;
  /** Open the setlist's iReal import (v1-focus item 4). Offered once the move has been heard. */
  onImport?: () => void;
}

/**
 * The first visit's opening move (v1-focus item 3): one ii–V–I heard as written, then with the
 * tritone sub, twice over, while the card shows which one is sounding and where the bass goes.
 */
export function HeroDemoCard({ hero, pass, sounding, finished, starting, onPlay, onStop, onDismiss, onImport }: Props) {
  const l = heroLabels(hero);
  const running = pass !== null;
  // at rest it shows the move's result once heard, the chart as written before
  const reharm = running ? sounding === "reharm" : finished;
  const bass = (reharm ? l.bassReharm : l.bassOriginal).map(prettyNote);
  const bars = [symbol(hero.ii), reharm ? l.reharm : l.original, symbol(hero.target)];
  const from = hero.ii.at.bar;
  const to = hero.target.at.bar;

  return (
    <SketchBox seed={seedOf("hero-demo")} strokeWidth={2} fill={paper.light} className="mb-5">
      <section data-hero-demo aria-labelledby="hero-demo-h" className="grid items-center gap-x-6 gap-y-4 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1fr)_auto] md:px-7">
        <div className="min-w-0">
          <h2 id="hero-demo-h" className="font-marker text-xl font-bold leading-tight md:text-2xl">
            {finished ? "That half-step in the bass is the tritone sub." : "Hear one move first."}
          </h2>
          <p className="mt-1 max-w-[60ch] text-sm text-ink-soft md:text-base">
            {finished
              ? "Same guide tones, new root. Now drag the dial to hear it across the whole tune, or import a chart you play from iReal Pro (chords only, kept in this browser)."
              : `Bars ${from}–${to}, a ii–V–I: as written, then with the ${prettySymbol(l.original)} swapped for ${prettySymbol(l.reharm)}. Listen to the bass.`}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {running ? (
              <button
                type="button"
                onClick={onStop}
                className="tap-lg cursor-pointer rounded-full border-2 border-ink bg-paper px-4 font-marker hover:bg-paper-shade"
              >
                ■ Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={onPlay}
                className="tap-lg cursor-pointer rounded-full border-2 border-ink bg-ink px-4 font-marker text-lg text-paper-light hover:-rotate-1"
              >
                ▶ {finished ? "Hear it again" : "Hear the tritone sub"}
              </button>
            )}
            {finished && onImport && (
              <button
                type="button"
                data-hero-import
                onClick={onImport}
                className="tap-lg cursor-pointer rounded-full border-2 border-ink bg-paper px-4 font-marker hover:-rotate-1 hover:bg-paper-shade"
              >
                Try it on a tune you know
              </button>
            )}
            <button
              type="button"
              onClick={onDismiss}
              className="cursor-pointer font-marker text-sm text-ink-soft underline decoration-dotted hover:text-ink pointer-coarse:min-h-11"
            >
              {finished ? "✕ Close" : "Skip"}
            </button>
            {running && (
              <span role="status" className="font-hand text-sm text-ink-soft">
                {starting ? "Tuning up the band…" : `${pass! + 1} of ${HERO_PASSES.length}`}
              </span>
            )}
          </div>
        </div>

        {/* the three bars, the V's bar flipping between as written and the sub, with the bass under them */}
        <figure className="min-w-0" aria-live="polite" aria-atomic>
          <figcaption className="mb-1 flex items-center gap-2 font-marker text-sm">
            <span
              data-hero-sounding={running ? sounding : ""}
              className={`rounded-full border-2 px-2 leading-tight transition-colors ${reharm ? "border-ink bg-ink text-paper-light" : "border-ink-soft text-ink-soft"}`}
            >
              {reharm ? "Reharm" : "As written"}
            </span>
            <span className="font-hand text-ink-soft">bass {bass.join(" → ")}</span>
            {running && <span className="sr-only">{reharm ? `Reharm: ${prettySymbol(l.reharm)}` : `As written: ${prettySymbol(l.original)}`}</span>}
          </figcaption>
          <div className="grid grid-cols-3 border-x-2 border-ink text-center font-marker">
            {bars.map((b, i) => (
              <div
                key={i}
                className={`px-3 py-1.5 text-2xl sm:px-5 ${i > 0 ? "border-l border-ink" : ""} transition-colors duration-200`}
                style={i === 1 && reharm ? { background: CATEGORY_WASH["dominant-sub"] } : undefined}
              >
                <ChordName symbol={b} />
              </div>
            ))}
            {bass.map((n, i) => (
              <div key={`b${i}`} className={`pb-1 text-sm ${i > 0 ? "border-l border-ink" : ""} ${i === 1 && reharm ? "font-bold text-ink" : "text-ink-soft"}`}>
                <span className="sr-only">bass </span>
                {n}
              </div>
            ))}
          </div>
        </figure>
      </section>
    </SketchBox>
  );
}
