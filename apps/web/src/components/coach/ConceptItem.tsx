import { learnName, type ConceptStatus } from "@reharm/theory-core";
import { recommendedFirstLabel } from "../../learn/pathModel";
import { DueDot, PathChip } from "../learn/PathChip";

/**
 * One concept on the "Your path" rail: its name, a line (Next up's reason, or the level and
 * formula) and its state chip; a Recommended-first concept carries a dashed chip that opens the
 * first unmet prerequisite's Learn (spec §B). States are this browser's own (rule 11).
 */
export function ConceptItem({
  id,
  status,
  on,
  line,
  wash: square,
  onPick,
  onLearnFirst,
  chip = true,
}: {
  id: string;
  status: ConceptStatus | undefined;
  on: boolean;
  line: string;
  /** Show the state chip (Next up's reason line already names the state). */
  chip?: boolean;
  wash?: string;
  onPick: () => void;
  onLearnFirst: (prereqId: string) => void;
}) {
  const unmet = status?.state === "recommendedFirst" ? status.recommendedFirst : [];
  return (
    <li className="space-y-0.5" data-rail-concept={id}>
      <button
        type="button"
        aria-current={on || undefined}
        onClick={onPick}
        className={`flex w-full cursor-pointer items-center gap-2 rounded-lg border-2 px-2 py-1.5 text-left hover:-rotate-1 motion-reduce:hover:rotate-0 ${
          on ? "border-ink bg-paper-light" : "border-transparent hover:border-ink-faint"
        }`}
      >
        <span
          aria-hidden
          className={`h-3 w-3 shrink-0 -rotate-6 rounded-sm ${square ? "" : "border-2 border-ink-soft"}`}
          style={square ? { background: square } : undefined}
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-marker text-[15px]">{learnName(id)}</span>
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-soft">
            <span className="min-w-0 truncate">{line}</span>
            {!unmet.length && chip && <PathChip status={status} />}
          </span>
        </span>
        {status?.due && <DueDot className="shrink-0 self-start" />}
      </button>
      {unmet.length > 0 && (
        <button
          type="button"
          onClick={() => onLearnFirst(unmet[0])}
          className="tap-lg ml-7 cursor-pointer rounded-full border-2 border-dashed border-ink-soft px-2 text-left font-marker text-xs leading-5 text-ink-soft hover:border-ink hover:text-ink"
        >
          {recommendedFirstLabel(unmet)}
        </button>
      )}
    </li>
  );
}
