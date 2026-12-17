import { useRevealState } from "../Reveal";
import { FIRST_RUN_HINTS, type HintScreen } from "./hints";

/*
 * One dismissible line per screen (spec §D "First-run hints"), Study's included (`hint.study`;
 * the demo swaps in a line that says what the app is). Stored as `reharm.reveal.hint.<screen>` through `useRevealState`, whose `hint.*`
 * keys skip the panel-open counter. If storage throws, the hint just shows each session.
 */

interface Props {
  screen: HintScreen;
  /**
   * A routing line is already showing (a PrereqNote or the return banner): one routing line at
   * a time (spec §A), so the hint waits.
   */
  hidden?: boolean;
  /** Replaces the screen's line (Practice on a touch-first phone has no ⌨). */
  text?: string;
  className?: string;
}

export function FirstRunHint({ screen, hidden = false, text, className = "" }: Props) {
  const [dismissed, setDismissed] = useRevealState(`hint.${screen}`);
  if (dismissed || hidden) return null;
  return (
    // a quiet margin note: the text and a small ✕ on one line, the ✕'s 44 px touch area overlapping
    // the line's padding so a phone gets no extra row for it
    <p role="note" data-first-run-hint={screen} className={`flex items-start gap-2 font-hand text-sm text-ink-soft ${className}`}>
      <span className="flex-1">{text ?? FIRST_RUN_HINTS[screen]}</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="-my-2.5 -mr-2 inline-grid min-h-9 min-w-9 shrink-0 cursor-pointer place-items-center rounded-full font-marker text-sm hover:bg-paper-shade hover:text-ink"
        aria-label="Got it: dismiss this tip"
        title="Got it"
      >
        ✕
      </button>
    </p>
  );
}
