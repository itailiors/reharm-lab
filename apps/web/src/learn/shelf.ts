import { tuneShelf, type ShelfTune } from "@reharm/theory-core";
import { dailyTunes } from "../daily/todaysReharm";

/*
 * The tune shelf for the start card, built once per visit. Building it runs the engine on every
 * shelf tune (about 130 ms on a laptop, more on a phone), so it waits for an idle moment after the
 * card has painted. The mood tunes load on demand, as they do for Today's reharm.
 */

let shelf: Promise<ShelfTune[]> | null = null;

const idle = (run: () => void) =>
  typeof requestIdleCallback === "function" ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 50);

export function loadShelf(): Promise<ShelfTune[]> {
  shelf ??= dailyTunes().then((tunes) => new Promise<ShelfTune[]>((resolve) => idle(() => resolve(tuneShelf(tunes)))));
  shelf.catch(() => {
    shelf = null; // the moods chunk failed (offline): try again next time the card opens
  });
  return shelf;
}
