import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";

const AFTER_PRINT_MS = 1000;

/**
 * Mounts the printed sheet only while the browser prints, from our button or the browser's own
 * Print (Ctrl+P), so the screen never pays for a second engraved form. A dark theme is lifted for
 * the print (ink on paper reads on white), then put back.
 */
export function usePrint() {
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    let theme: string | undefined;
    let unmount: ReturnType<typeof setTimeout> | undefined;
    const before = () => {
      clearTimeout(unmount);
      theme ??= root.dataset.theme;
      delete root.dataset.theme;
      // synchronous, so the sheet is in the page before the browser lays the print out
      flushSync(() => setPrinting(true));
    };
    const after = () => {
      // Safari's print() doesn't block and can fire this before it has taken the page: wait a moment
      clearTimeout(unmount);
      unmount = setTimeout(() => {
        if (theme) root.dataset.theme = theme;
        theme = undefined;
        setPrinting(false);
      }, AFTER_PRINT_MS);
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      clearTimeout(unmount);
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  const print = useCallback(() => window.print(), []);
  return { printing, print };
}
