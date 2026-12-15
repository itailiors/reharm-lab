import { chroma, isMoodTuneId, moodVersion, referenceTune, transposeTune, type MoodId, type NoteEvent, type Tune } from "@reharm/theory-core";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchTune, LibraryError, saveMelody } from "./library/api";
import { checkApi, onceOnline } from "./library/apiStatus";
import { toast } from "./components/Toaster";
import { DEMO } from "./demo";
import { readItem, writeItem } from "./storage";
import type { DeepLink } from "./deepLink";

const LAST_TUNE = "reharm.tune";
/** Remembered with the id, so "that tune is gone" can name it after it's been deleted. */
const LAST_TITLE = "reharm.tune.title";
/** Per-tune transposition: `reharm.key:<tune id>` = the tonic you last played it in. */
const KEY_PREFIX = "reharm.key:";

/**
 * The tune on the stand: which chart (from the library; the reference tune until one loads), the
 * key it's in, and the deep link the page was opened with.
 *
 * `baseTune` is the chart as written; `tune` is it in the key you've chosen. Everything downstream
 * (engine, moves, playback, heatmap, Deep Dive) only ever sees `tune`.
 *
 * `pendingLink` is the opening link until the caller has applied it to its tune (which may still be
 * loading) and called `linkApplied`. Until then the address bar is left alone, so a reload mid-load
 * still has the link.
 */
export function useTuneOnStand(initialLink: DeepLink | null) {
  const [baseTune, setTune] = useState<Tune>(referenceTune);
  const [pendingLink, setPendingLink] = useState<DeepLink | null>(initialLink);
  const linkApplied = useCallback(() => setPendingLink(null), []);

  const [keyTonic, setKeyTonic] = useState<string | null>(() => readItem(KEY_PREFIX + referenceTune.id));
  // Each tune remembers the key you last played it in.
  useEffect(() => setKeyTonic(readItem(KEY_PREFIX + baseTune.id)), [baseTune.id]);
  /** Change key and remember it for this tune (its own key forgets the entry). */
  const changeKey = useCallback(
    (k: string) => {
      const home = chroma(k) === chroma(baseTune.key.tonic);
      setKeyTonic(home ? null : k);
      writeItem(KEY_PREFIX + baseTune.id, home ? null : k);
    },
    [baseTune],
  );
  /** Change key without remembering it: opening a link doesn't change "the key you last played this in". */
  const showInKey = useCallback(
    (k: string) => setKeyTonic(chroma(k) === chroma(baseTune.key.tonic) ? null : k),
    [baseTune],
  );
  const keyed = useMemo(
    () => (keyTonic && chroma(keyTonic) !== chroma(baseTune.key.tonic) ? transposeTune(baseTune, keyTonic) : baseTune),
    [baseTune, keyTonic],
  );
  // ── Same Tune, New Mood: a `mood-…` tune can be heard in a mood (theory-core's moodVersion). The
  // mood swaps the chords before anything downstream sees the tune, so the band, the sheet and the
  // engine all play the mood. Another tune drops it.
  const [mood, setMoodState] = useState<MoodId | null>(null);
  useEffect(() => setMoodState(null), [baseTune.id]);
  const setMood = useCallback((m: MoodId | null) => setMoodState(m), []);
  const moodOn = mood && isMoodTuneId(baseTune.id) ? mood : null;
  const version = useMemo(() => (moodOn ? moodVersion(keyed, moodOn) : null), [keyed, moodOn]);
  const tune = version?.tune ?? keyed;
  const moodChanged = useMemo(() => new Set(version?.changed ?? []), [version]);

  const loadTune = useCallback(async (id: string) => {
    const t = id === referenceTune.id ? referenceTune : await fetchTune(id);
    setTune(t);
    writeItem(LAST_TUNE, id);
    writeItem(LAST_TITLE, t.title);
  }, []);
  /** Save the melody the player entered on this chart and put the tune back on the stand with it. */
  const setMelody = useCallback(
    async (notes: NoteEvent[]) => {
      setTune(await saveMelody(baseTune.id, notes));
    },
    [baseTune.id],
  );
  const backToReference = useCallback((note: string) => {
    setTune(referenceTune);
    writeItem(LAST_TUNE, referenceTune.id);
    writeItem(LAST_TITLE, referenceTune.title);
    toast(note, { tone: "warn" });
  }, []);

  // Open the tune a link names, or else reopen the one that was on the stand last time.
  // (A link without `tune` means the reference tune.)
  useEffect(() => {
    const last = initialLink ? (initialLink.tune ?? referenceTune.id) : readItem(LAST_TUNE);
    const lastTitle = initialLink ? null : readItem(LAST_TITLE);
    if (!last || last === referenceTune.id) return;
    let live = true; // false once this effect is cleaned up (StrictMode runs it twice in dev)
    let cancelRetry = () => {};
    const restore = () =>
      loadTune(last).catch(async (err) => {
        if (!live) return;
        if (err instanceof LibraryError && err.status === 404) {
          setPendingLink(null);
          backToReference(
            initialLink
              ? `That link is to a tune that isn't in ${DEMO ? "the demo library" : "your library"} (“${last}”), so here's ${referenceTune.title} instead.`
              : `${lastTitle ? `“${lastTitle}”` : "The tune you had open"} is no longer in your library, so here's ${referenceTune.title} instead.`,
          );
        } else if (err instanceof LibraryError && err.unreachable && (await checkApi()) !== "online" && live) {
          // The API is down (the banner says so). Keep the reference tune for now, and
          // put the remembered one back on the stand as soon as the API returns.
          cancelRetry = onceOnline(() => void restore());
        }
      });
    void restore();
    return () => {
      live = false;
      cancelRetry();
    };
  }, [loadTune, backToReference, initialLink]);

  return { baseTune, tune, keyTonic, changeKey, showInKey, loadTune, setMelody, backToReference, pendingLink, linkApplied, mood: moodOn, setMood, moodChanged };
}
