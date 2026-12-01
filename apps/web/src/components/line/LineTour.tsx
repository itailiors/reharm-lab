import { SketchBox } from "../../design/rough";
import { seedOf } from "../../design/tokens";
import { TOUR_STEPS } from "./lineCopy";
import { isLastStep, type TourState } from "./lineTourState";

/**
 * The opt-in walkthrough, drawn inside the line's slot (not a modal, nothing covers the page).
 * Skip on every step; Next, then Done on the last.
 */
export function LineTour({ tour, onNext, onSkip }: { tour: TourState; onNext: () => void; onSkip: () => void }) {
  if (!tour.open) return null;
  const step = TOUR_STEPS[tour.step];
  const last = isLastStep(tour, TOUR_STEPS.length);
  const btn = "cursor-pointer rounded-full border-2 px-3 py-0.5 font-marker text-sm";
  return (
    <SketchBox seed={seedOf("hidden-line:tour")} className="animate-ink-in mt-2" innerClassName="px-3 py-2">
      <div role="group" aria-label="How the hidden line works" data-hidden-line-tour={tour.step}>
        <p className="font-marker text-sm text-ink-soft">
          Step {tour.step + 1} of {TOUR_STEPS.length} · {step.title}
        </p>
        <p className="mt-1 font-hand" aria-live="polite">
          {step.body}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={onSkip} className={`${btn} border-dashed border-ink-soft text-ink-soft hover:bg-paper-shade`}>
            Skip
          </button>
          <button type="button" onClick={onNext} className={`${btn} border-ink bg-ink text-paper-light`}>
            {last ? "Done" : "Next ▸"}
          </button>
        </div>
      </div>
    </SketchBox>
  );
}
