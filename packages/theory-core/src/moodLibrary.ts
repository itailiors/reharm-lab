/*
 * The Same Tune, New Mood tunes sit behind their own entry point (`@reharm/theory-core/moods`), like the
 * SUB SHEET charts: the web app loads them only when a `?tune=mood-…` link or the mood page asks for one,
 * and they never seed or list in a library (they are not in `BUNDLED_TUNES`).
 */
export { MOOD_TUNES, findMoodTune } from "./fixtures/moodTunes";
export { MOOD_ID_PREFIX } from "./moods";
