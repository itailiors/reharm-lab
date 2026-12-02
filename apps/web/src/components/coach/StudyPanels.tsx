import { chordTones, chroma, prettyNote, prettySymbol, voiceMotion, type DrillStep } from "@reharm/theory-core";
import { midiName } from "../../midi/useMidi";
import { ChordName } from "../ChordName";

/** A sounding MIDI note named as that chord spells it (A♭ in Fm9, not G♯). */
export function spelled(step: DrillStep, midi: number) {
  const tone = chordTones(step.chord).find((t) => chroma(t.note) === midi % 12);
  return tone ? prettyNote(tone.note) : midiName(midi).replace(/-?\d+$/, "");
}

const SPLIT = 55; // G3, as on the keyboard: below it the left hand, from it up the right
const DEGREE_NAME: Record<string, string> = { "1": "root", "3": "3rd", b3: "♭3rd", "4": "4th", "5": "5th", b5: "♭5th", "#5": "♯5th", "6": "6th", "7": "7th", b7: "♭7th", bb7: "°7th" };

const INTERVAL_NAME = ["root", "♭9", "9", "♯9", "3rd", "11", "♯11", "5th", "♭13", "13", "♭7th", "7th"];

/** A note of the voicing as you'd say it at the piano: "B♭ (♭3rd)". */
function noteWithDegree(step: DrillStep, midi: number) {
  const tone = chordTones(step.chord).find((t) => chroma(t.note) === midi % 12);
  // a colour the engine added to the voicing (the 9 on an F6) isn't a chord tone: name it from the root
  const degree = tone ? (DEGREE_NAME[tone.degree] ?? prettyNote(tone.degree)) : INTERVAL_NAME[(midi - chroma(step.chord.root) + 120) % 12];
  return { name: spelled(step, midi), degree };
}

const STUDY_PILL = "tap-lg cursor-pointer whitespace-nowrap rounded-full border-2 border-ink px-3 font-marker hover:bg-paper-shade disabled:cursor-default disabled:opacity-35";

/** Study mode, above the keys: ‹ Last chord · which chord this is · Next chord ›, and a play button. */
export function StudyNav({ steps, at, onStep, onHear }: { steps: DrillStep[]; at: number; onStep: (i: number) => void; onHear: () => void }) {
  const step = steps[at];
  return (
    <div className="flex items-center justify-between gap-2">
      <button type="button" onClick={() => onStep(at - 1)} disabled={at === 0} aria-label="Last chord" className={STUDY_PILL}>
        ‹ Last
      </button>
      <button type="button" onClick={onHear} className="min-w-0 cursor-pointer text-center" aria-live="polite" title="Hear this chord">
        <span className="flex items-baseline justify-center gap-1.5">
          <ChordName symbol={step.symbol} className="text-2xl" />
          <span aria-hidden className="text-sm text-ink-soft">▶</span>
        </span>
        <span className="block font-hand text-xs text-ink-soft">
          chord {at + 1} of {steps.length}
          {step.resolution ? " · resolution" : ""}
        </span>
      </button>
      <button type="button" onClick={() => onStep(at + 1)} disabled={at === steps.length - 1} aria-label="Next chord" className={STUDY_PILL}>
        Next ›
      </button>
    </div>
  );
}

/**
 * Study mode, below the keys: how to play the chord shown on them. Each hand's notes bottom to
 * top with their degrees, how the voices got here from the last chord, and the step's job in
 * the move. Nothing is graded.
 */
export function StudyNotes({ steps, at }: { steps: DrillStep[]; at: number }) {
  const step = steps[at];
  const notes = [step.target.bass, ...step.target.upper].sort((a, b) => a - b);
  const hand = (lh: boolean) => notes.filter((m) => (m < SPLIT) === lh).map((m) => noteWithDegree(step, m));
  const left = hand(true);
  const right = hand(false);
  return (
    <div className="space-y-2 rounded-xl border-2 border-dashed border-ink-faint p-3 md:p-4">
      <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1 font-hand text-base">
        {[
          ["Left hand", left],
          ["Right hand", right],
        ].map(([label, ns]) =>
          (ns as ReturnType<typeof noteWithDegree>[]).length ? (
            <div key={label as string} className="contents">
              <dt className="font-marker text-sm uppercase tracking-wide text-ink-soft">{label as string}</dt>
              <dd>
                {(ns as ReturnType<typeof noteWithDegree>[]).map((n, i) => (
                  <span key={i}>
                    {i > 0 && <span className="text-ink-faint"> · </span>}
                    <span className="font-marker text-ink">{n.name}</span>
                    {n.degree && <span className="text-sm text-ink-soft"> ({n.degree})</span>}
                  </span>
                ))}
              </dd>
            </div>
          ) : null,
        )}
      </dl>
      <p className="-mt-1 font-hand text-xs text-ink-faint">Bottom to top. Keys from G3 up are the right hand.</p>

      {at > 0 && (
        <p className="font-hand text-sm">
          <span className="font-marker text-ink-soft">From {prettySymbol(steps[at - 1].symbol)}:</span> {voiceMotion(steps[at - 1], step)}
        </p>
      )}
      {step.stepCue && (
        <p className="font-hand text-sm">
          <span className="font-marker text-ink-soft">{step.stepCue.role}:</span> {step.stepCue.whyHere}
        </p>
      )}
    </div>
  );
}
