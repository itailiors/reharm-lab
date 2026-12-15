import { BUNDLED_TUNES } from "./index";
import { SUBSHEET_TUNES } from "./fixtures/subsheetTunes";
import { MOOD_TUNES } from "./fixtures/moodTunes";

/*
 * The SUB SHEET daily charts sit behind their own entry point (`@reharm/theory-core/subsheet`), not the
 * root barrel, so the web app loads their ~70 kB only when a `?tune=subsheet-…` link asks for one.
 */
export { SUBSHEET_TUNES };

/** Every SUB SHEET chart id starts with this; the web app uses it to decide whether to load the charts. */
export const SUBSHEET_ID_PREFIX = "subsheet-";

/**
 * A tune by id among the bundled ones, the SUB SHEET daily charts and the Same Tune, New Mood tunes. The SUB SHEET charts are
 * reachable by link (`?tune=subsheet-0001`) but are not in `BUNDLED_TUNES`, so they never seed or list in a library.
 */
export const findBundledTune = (id: string) => [...BUNDLED_TUNES, ...SUBSHEET_TUNES, ...MOOD_TUNES].find((t) => t.id === id);
