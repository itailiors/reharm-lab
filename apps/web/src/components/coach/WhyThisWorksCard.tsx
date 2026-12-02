import { symbol, type DrillStep, type Lesson, type ReharmMove, type RulePedagogy } from "@reharm/theory-core";
import { useState } from "react";
import { countOpen } from "../../usage/panelOpens";
import { ChordName } from "../ChordName";
import { GlossaryChip } from "../learn/GlossaryChip";
import { GlossText } from "../learn/GlossText";
import { termForConcept } from "../learn/chipText";

/**
 * The Why card beside the drill. With a lesson it collapses to formula + the lesson's headline +
 * its rule, and "Why? (n steps)" reopens Learn (spec §A, stage 2). Without one (a rule whose
 * lesson isn't written yet): the generalized rule card, the original progression and the active
 * step's cue, as before.
 */
export function WhyThisWorksCard({
  pedagogy,
  move,
  keyLabel,
  activeStep,
  lesson,
  onLearn,
  onLearnConcept,
}: {
  pedagogy: RulePedagogy;
  move: ReharmMove;
  keyLabel: string;
  activeStep?: DrillStep;
  lesson: Lesson | null;
  onLearn: () => void;
  onLearnConcept?: (conceptId: string) => void;
}) {
  const [more, setMore] = useState(false);
  if (lesson) {
    // spec §D, Coach row: the move's own term and the formula's numerals carry chips; the own term's
    // "Learn it" opens this concept's Learn stage
    const own = termForConcept(move.ruleId);
    return (
      <aside aria-label="Why this move works" data-why-card className="space-y-1.5 rounded-lg border-2 border-ink/80 bg-wash-mustard/20 px-3.5 py-2.5 text-sm leading-snug">
        <span className="font-marker text-xs font-bold uppercase tracking-wider text-ink-soft">
          💡 Why this works ·{" "}
          {own && (
            <>
              <GlossaryChip term={own} onLearn={onLearn} /> ·{" "}
            </>
          )}
          <span className="text-ink">
            <GlossText text={pedagogy.formula} numerals onLearn={onLearnConcept} />
          </span>
        </span>
        <p className="font-hand text-base text-ink">{lesson.headline}</p>
        <p className="font-medium text-ink">{lesson.rule}</p>
        <button type="button" onClick={onLearn} className="cursor-pointer font-marker text-xs text-ink-soft underline decoration-dotted hover:text-ink">
          Why? ({lesson.steps.length} steps)
        </button>
      </aside>
    );
  }
  return (
    <aside
      aria-label="Why this move works"
      className="space-y-1.5 rounded-lg border-2 border-ink/80 bg-wash-mustard/20 px-3.5 py-2.5 text-sm leading-snug"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-marker text-xs font-bold uppercase tracking-wider text-ink-soft">
          💡 Why this works · <span className="text-ink">{pedagogy.formula}</span>
        </span>
        {move.original.length > 0 && (
          <span className="font-hand text-xs text-ink-soft">
            Replaces{" "}
            {move.original.map((c, i) => (
              <span key={c.id + i}>
                {i > 0 && " → "}
                <ChordName symbol={symbol(c)} className="font-bold text-ink line-through decoration-1" />
              </span>
            ))}
            {move.targetSymbol && (
              <>
                {" → "}
                <ChordName symbol={move.targetSymbol} className="text-ink-soft" />
              </>
            )}
          </span>
        )}
      </div>

      <p className="font-medium text-ink">{pedagogy.whyItWorks}</p>

      <button
        type="button"
        aria-expanded={more}
        onClick={() => {
          if (!more) countOpen("coach.whenToUse");
          setMore(!more);
        }}
        className="cursor-pointer font-marker text-xs text-ink-soft underline decoration-dotted hover:text-ink"
      >
        When to use it, and the bandstand cue <span aria-hidden>{more ? "▾" : "▸"}</span>
      </button>
      {more && (
        <p className="text-xs text-ink-soft">
          <span className="font-marker uppercase text-ink">When to use:</span> {pedagogy.whenToUse}{" "}
          <span className="text-ink-faint">·</span>{" "}
          <span className="font-marker uppercase text-ink">Bandstand cue:</span> {pedagogy.bandstandCue}{" "}
          <span className="text-ink-faint">·</span>{" "}
          <span className="font-marker uppercase text-ink">In {keyLabel}:</span> {move.text.summary}
        </p>
      )}

      {activeStep?.stepCue && (
        <div className="mt-1 border-t border-dashed border-ink-faint pt-1.5 text-xs text-ink">
          <span className="font-marker uppercase tracking-wide text-ink">
            Active step — {activeStep.stepCue.role}:
          </span>{" "}
          <span className="text-ink-soft">{activeStep.stepCue.whyHere}</span>
        </div>
      )}
    </aside>
  );
}
