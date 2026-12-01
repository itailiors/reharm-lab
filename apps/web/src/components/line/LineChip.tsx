import { CHIP } from "./lineCopy";

/**
 * The one small show/hide chip, inside the line's own slot (no toolbar change). Hidden, it is the
 * only thing the slot renders; shown, it sits in the line's heading row.
 */
export function LineChip({ shown, onToggle, touchFirst = false }: { shown: boolean; onToggle: () => void; touchFirst?: boolean }) {
  return (
    <button
      type="button"
      aria-expanded={shown}
      title={shown ? undefined : CHIP.showTitle}
      onClick={onToggle}
      data-hidden-line-chip={shown ? "hide" : "show"}
      className={`cursor-pointer rounded-full border-2 border-dashed border-ink-soft px-3 py-0.5 font-marker text-sm text-ink-soft hover:border-ink hover:text-ink ${
        touchFirst ? "inline-flex min-h-11 items-center" : ""
      }`}
    >
      <span aria-hidden>{shown ? "● " : "○ "}</span>
      {shown ? CHIP.hide : CHIP.show}
    </button>
  );
}
