import { moodInfo, prettyNote, referenceTune, type MoodId, type PathwayEdit, type Tune } from "@reharm/theory-core";
import { useEffect, useMemo, useState } from "react";
import { toast } from "./components/Toaster";
import { withLineFlag } from "./components/line/HiddenLineSlot"; // [hidden-line]
import { writeDeepLink, type DeepLink } from "./deepLink";

interface Options {
  /** The tune on the stand, untransposed, and as shown (maybe in another key). */
  baseTune: Tune;
  tune: Tune;
  keyTonic: string | null;
  level: number;
  selectedId: string | null;
  picks: string[];
  kept: string[];
  tempo: number;
  setTempo: (t: number) => void;
  /** The opening link, until it's applied (useTuneOnStand). */
  pendingLink: DeepLink | null;
  linkApplied: () => void;
  showInKey: (k: string) => void;
  edit: (e: PathwayEdit) => void;
  play: () => void;
  /** A Same Tune, New Mood tune's mood (null = as written). */
  mood: MoodId | null;
  setMood: (m: MoodId | null) => void;
}

/**
 * The reharm on the stand as a link, both ways: the opening link is applied once its tune is on
 * the stand, the address bar then follows every change, and Share copies it with `play=1`.
 *
 * Call it after the effect that resets state for a new tune, so the link's state lands last.
 */
export function useShareableLink(o: Options) {
  const { baseTune, tune, keyTonic, level, selectedId, picks, kept, tempo, setTempo, pendingLink, linkApplied, showInKey, edit, mood, setMood } = o;
  // Applying is idempotent (StrictMode re-runs it with the same link). The key isn't saved as
  // "the key you last played this in": opening a link doesn't change that.
  const [playPrompt, setPlayPrompt] = useState(false);
  useEffect(() => {
    const l = pendingLink;
    if (!l || baseTune.id !== (l.tune ?? referenceTune.id)) return;
    if (l.key) showInKey(l.key);
    edit({ type: "link", level: l.level, picks: l.picks, keep: l.keep, move: l.move });
    if (l.tempo) setTempo(l.tempo);
    if (l.mood) setMood(l.mood);
    if (l.play) setPlayPrompt(true);
    linkApplied();
  }, [baseTune, pendingLink, edit, showInKey, linkApplied, setTempo, setMood]);

  /** This reharm as a link: tune, key, dial, picks, the open move and a non-default tempo. */
  const linkState = useMemo(
    (): Partial<DeepLink> => ({
      tune: baseTune.id,
      key: keyTonic ?? undefined,
      level,
      move: selectedId ?? undefined,
      picks,
      keep: kept,
      tempo: tempo !== baseTune.tempo ? tempo : undefined,
      mood: mood ?? undefined,
    }),
    [baseTune, keyTonic, level, selectedId, picks, kept, tempo, mood],
  );
  // The address bar always holds the reharm on the stand, so copying it shares it. Debounced:
  // a tempo drag would otherwise hit the browser's replaceState rate limit (Safari throws).
  useEffect(() => {
    if (pendingLink) return;
    const t = setTimeout(() => {
      const { pathname, search, hash } = window.location;
      const next = withLineFlag(writeDeepLink(linkState)); // [hidden-line]
      if (next === search) return;
      try {
        window.history.replaceState(window.history.state, "", pathname + next + hash);
      } catch {
        /* rate-limited: the next change writes it */
      }
    }, 300);
    return () => clearTimeout(t);
  }, [linkState, pendingLink]);

  const shareLink = async () => {
    const { origin, pathname } = window.location;
    const url = origin + pathname + writeDeepLink({ ...linkState, play: true });
    try {
      await navigator.clipboard.writeText(url);
      toast(`Link copied: it opens ${tune.title}${mood ? ` (${moodInfo(mood).label.toLowerCase()})` : ""} on level ${level}${keyTonic ? ` in ${prettyNote(tune.key.tonic)}` : ""}${picks.length || kept.length ? " with your picks" : ""}, ready to play.`);
    } catch {
      toast(`Couldn't reach the clipboard. The address bar has the same link.`, { tone: "warn" });
    }
  };
  const playFromLink = () => {
    setPlayPrompt(false);
    o.play();
  };
  return { playPrompt, closePlayPrompt: () => setPlayPrompt(false), shareLink, playFromLink };
}
