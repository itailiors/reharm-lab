import { keys, wash } from "../../design/tokens";

/** Legend swatch matching the keys: a washed key with the hand's shape tag (LH square, RH dot). */
export function HandTag({ hand }: { hand: "L" | "R" }) {
  return (
    <svg viewBox="0 0 12 16" className="inline-block h-4 w-3 align-[-3px]" aria-hidden="true">
      <rect x="0.5" y="0.5" width="11" height="15" rx="1" fill={hand === "L" ? wash.brick : wash.blue} stroke={keys.line} />
      {hand === "L" ? <rect x="3.5" y="9.5" width="5" height="5" fill={keys.black} /> : <circle cx="6" cy="12" r="2.6" fill={keys.black} />}
    </svg>
  );
}

/** Legend swatch for the guide-tone mark on the keys: an ink double ring. */
export function GuideTag() {
  return (
    <svg viewBox="0 0 16 16" className="inline-block h-4 w-4 align-[-3px]" aria-hidden="true">
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="8" cy="8" r="4.3" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

/** A row of radio pills (chord, family, hands…). */
export function Pills<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  /** `unavailable`: drawn dimmed but still clickable, so picking it can say why. */
  options: { id: T; label: string; unavailable?: boolean }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          aria-disabled={o.unavailable || undefined}
          onClick={() => onChange(o.id)}
          className={`cursor-pointer rounded-full border-2 px-3 py-0.5 font-marker text-sm aria-disabled:opacity-50 ${value === o.id ? "border-ink bg-ink text-paper-light" : "border-dashed border-ink-soft hover:bg-paper-shade"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
