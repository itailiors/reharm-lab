import { useLayoutEffect, useRef, useState } from "react";
import { PenKeyboard, type PenKeyboardProps } from "./PenKeyboard";
import { whiteCount } from "./keyboardRows";
import { keyCentre, phoneFocus, phoneKeyRange, phoneKeyWidth } from "./scrollKeysLayout";

interface Props extends Omit<PenKeyboardProps, "low" | "high" | "checkNear"> {
  /** The notes to bring into view (the voicing on screen). */
  focus: number[];
  /** Notes the range must cover besides `focus` (the chords either side), so it doesn't jump between them. */
  span?: number[];
}

/**
 * A phone's keyboard: two octaves or more, with keys wide enough to read and tap, in a sideways
 * scroller that glides to the voicing whenever it changes. The whole voicing fits in view: a wide
 * one gets narrower keys, and only when even the narrowest can't hold it does the bass sit just
 * off the edge (`phoneFocus`).
 */
export function ScrollKeys({ focus, span = [], ...pen }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(0);
  const { low, high } = phoneKeyRange([...focus, ...span]);
  const shown = phoneFocus(view, focus);
  const lo = Math.min(...shown);
  const hi = Math.max(...shown);
  const keyPx = phoneKeyWidth(view, whiteCount(lo, hi));
  const width = whiteCount(low, high) * keyPx;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    setView(el.clientWidth);
    const ro = new ResizeObserver(() => setView(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // centre the voicing whenever its notes change; the first placement jumps, later ones glide
  // (unless motion is reduced)
  const placed = useRef(false);
  const focusKey = `${[...focus].sort((a, b) => a - b).join(",")}|${keyPx}|${low}`;
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || !view) return;
    const mid = (keyCentre(low, lo) + keyCentre(low, hi)) / 2; // white-key widths from the left edge
    const left = Math.max(0, mid * keyPx - view / 2);
    const smooth = placed.current && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof el.scrollTo === "function") el.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
    else el.scrollLeft = left;
    placed.current = true;
  }, [focusKey, view]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={box} data-scroll-keys={`${low}-${high}`} className="overflow-x-auto overscroll-x-contain">
      <div style={{ width: view ? `${width}px` : "100%" }}>
        {/* the red check goes over the voicing, not at the far end of a strip that scrolls */}
        <PenKeyboard low={low} high={high} {...pen} checkNear={[...shown].sort((a, b) => a - b)[shown.length >> 1]} />
      </div>
    </div>
  );
}
