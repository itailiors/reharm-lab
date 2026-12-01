/*
 * The Hidden Line's three remembered choices, the only storage the feature touches (lineFlag.test
 * checks that no other file in components/line does). They are viewer preferences, like the theme or
 * a folded panel (Reveal.tsx): no practice data, nothing sent anywhere. Every access is wrapped, so
 * a private window or blocked storage just means the defaults: the line hidden, the tour not taken.
 */

export const PREF_KEYS = {
  /** "1" when the viewer turned the line on; anything else (or nothing) means hidden. */
  shown: "reharm.line.shown",
  /** "1" once the walkthrough was finished or skipped. */
  tourDone: "reharm.line.tourDone",
  /** "1" once the one-time "New here?" hint has been shown. */
  hintSeen: "reharm.line.hintSeen",
} as const;

export type LinePref = keyof typeof PREF_KEYS;
export type LinePrefs = Record<LinePref, boolean>;

/** The defaults: hidden, no tour taken, hint not yet shown. */
export const DEFAULT_PREFS: LinePrefs = { shown: false, tourDone: false, hintSeen: false };

/** The slice of `Storage` used here (so a test can pass a Map-backed fake). */
export type PrefStore = Pick<Storage, "getItem" | "setItem">;

/** The page's storage, or undefined where there is none or touching it throws. */
export function pageStore(): PrefStore | undefined {
  try {
    return typeof window === "undefined" ? undefined : (window.localStorage ?? undefined);
  } catch {
    return undefined;
  }
}

/** Read all three; any failure gives that pref's default. */
export function readPrefs(store: () => PrefStore | undefined = pageStore): LinePrefs {
  const out = { ...DEFAULT_PREFS };
  for (const k of Object.keys(PREF_KEYS) as LinePref[]) {
    try {
      const v = store()?.getItem(PREF_KEYS[k]);
      out[k] = v === "1";
    } catch {
      out[k] = DEFAULT_PREFS[k];
    }
  }
  return out;
}

/** Remember one; a failure is ignored (the choice just isn't remembered). */
export function writePref(k: LinePref, v: boolean, store: () => PrefStore | undefined = pageStore): void {
  try {
    store()?.setItem(PREF_KEYS[k], v ? "1" : "0");
  } catch {
    /* private mode or blocked storage */
  }
}
