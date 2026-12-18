import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { pen } from "../design/tokens";

/**
 * "⋯ More tools": the tabs a first visit doesn't need yet (Practice, Voicings, Changes) and the
 * page's occasional tools (Engine X-ray, the solo heatmap, Share, Print, shortcuts, the pedal
 * link), folded behind one pill so the first view leads with the tune, the dial and the moves (P6
 * persona review: 45 controls above the fold; v1-focus item 2). The pill opens a drawer from the
 * left with the tools under short headings (`MoreGroup`), Itai's phone notes (#92). Esc, ✕ or a
 * click on the page behind closes it and focus goes back to the pill; picking an item closes it
 * too. `dot` marks the pill once, after the first reharm you heard, until it's opened.
 */
export function MoreMenu({ children, dot = false, onOpen }: { children: (close: () => void) => ReactNode; dot?: boolean; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      // modal: no key reaches the page's shortcuts behind it (Space on ✕ mustn't start the band);
      // the default action stays, so Space and Enter still press the focused button
      e.stopPropagation();
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
        return;
      }
      // modal: Tab wraps inside the drawer
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input, select");
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open]);

  return (
    <div className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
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
      {open &&
        createPortal(
          // a portal, so no transformed header can trap the fixed drawer inside itself
          <div className="fixed inset-0 z-50 flex bg-ink/20" onClick={() => close()}>
            <div
              ref={panel}
              id={id}
              role="dialog"
              aria-modal="true"
              aria-label="More tools"
              onClick={(e) => e.stopPropagation()}
              className="more-drawer flex h-full w-[min(20rem,calc(100vw-3rem))] flex-col gap-3 overflow-y-auto overscroll-contain border-r-2 border-ink bg-paper-light p-4"
            >
              <header className="flex items-center justify-between gap-3">
                <h2 className="font-marker text-xl font-bold uppercase">More tools</h2>
                <button
                  ref={closeButton}
                  type="button"
                  onClick={() => close()}
                  aria-label="Close"
                  className="tap-lg cursor-pointer font-marker text-2xl leading-none hover:rotate-6"
                >
                  ✕
                </button>
              </header>
              {children(() => close(false))}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

/** A heading and its tools inside the More tools drawer. */
export function MoreGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-1 border-t-2 border-dashed border-ink-faint pt-2">
      <h3 id={id} className="px-2 font-marker text-sm font-bold uppercase text-ink-soft">
        {title}
      </h3>
      {children}
    </section>
  );
}

/** A tool in the More tools drawer: a row with a short line of what it's for. */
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
