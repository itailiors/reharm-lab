import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { pen } from "../design/tokens";

/**
 * "⋯ More tools": the tabs a first visit doesn't need yet (Practice, Voicings, Changes) and the
 * page's occasional tools (Engine X-ray, the solo heatmap, Share, shortcuts, the pedal link),
 * folded behind one pill so the first view leads with the tune, the dial and the moves (P6
 * persona review: 45 controls above the fold; v1-focus item 2). A popover like ⚙: Esc or a click
 * outside closes it and focus goes back to the pill; picking an item closes it too. `dot` marks
 * it once, after the first reharm you heard, until it's opened.
 */
export function MoreMenu({ children, dot = false, onOpen }: { children: (close: () => void) => ReactNode; dot?: boolean; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  // The pill can sit mid-row on a phone: slide the panel left so it never runs off the screen.
  const panel = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  useLayoutEffect(() => {
    if (!open || !panel.current) return setShift(0);
    const r = panel.current.getBoundingClientRect();
    const over = r.right - shift - (document.documentElement.clientWidth - 8);
    setShift(Math.max(0, over));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- measured once per open
  }, [open]);
  // a rotated phone or a narrower window would leave the old offset: close instead (width only,
  // since a phone's address bar sliding away resizes the height on every scroll)
  useEffect(() => {
    if (!open) return;
    const width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== width) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);

  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        className={`relative cursor-pointer whitespace-nowrap rounded-full border-2 border-dashed border-ink px-3 py-0.5 font-marker hover:bg-paper-shade pointer-coarse:min-h-11 ${open ? "bg-paper-shade" : ""}`}
      >
        <span aria-hidden>⋯ </span>More tools
        {dot && (
          <span
            data-more-tools-dot
            className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-paper-light"
            style={{ background: pen.red }}
          >
            <span className="sr-only"> (new)</span>
          </span>
        )}
      </button>
      <div
        ref={panel}
        id={id}
        hidden={!open}
        style={shift ? { transform: `translateX(-${shift}px)` } : undefined}
        role="group"
        aria-label="More tools"
        className="absolute left-0 top-full z-40 mt-2 flex w-max max-w-[min(20rem,calc(100vw-2rem))] flex-col items-start gap-2 rounded-lg border-2 border-ink bg-paper-light p-3 shadow-[3px_3px_0_var(--color-ink)]"
      >
        {open && children(() => setOpen(false))}
      </div>
    </div>
  );
}

/** A tool in the More tools menu: a pill with a short line of what it's for. */
export function MoreItem({ icon, label, hint, onClick, onPointerEnter }: { icon: string; label: string; hint: string; onClick: () => void; onPointerEnter?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={onPointerEnter}
      className="group flex w-full cursor-pointer items-baseline gap-2 rounded-md px-2 py-1 text-left hover:bg-paper-shade pointer-coarse:min-h-11"
    >
      <span aria-hidden className="w-5 shrink-0 text-center">
        {icon}
      </span>
      <span>
        <span className="font-marker">{label}</span>
        <span className="block text-xs text-ink-soft">{hint}</span>
      </span>
    </button>
  );
}
