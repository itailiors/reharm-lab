import { useCallback, useState } from "react";
import { flushSync } from "react-dom";
import { APP_MODES, type AppMode } from "./components/ModeSwitch";
import { prefersReducedMotion } from "./device/media";
import { readItem, writeItem } from "./storage";
import { ChangesPage, CoachPage, PracticeMode, VoicingsPage } from "./screens";
import type { BridgeLink, DeepLink } from "./deepLink";

const STORE = "reharm.mode";

/** The tab the page opens on: a Daily link's, else the remembered one (a deep link shows the lead sheet). */
function initialMode(bridge: BridgeLink, initialLink: DeepLink | null): AppMode {
  // a Daily link names its tab (a move slug opens its concept in the Coach)
  if (bridge.mode) return bridge.mode;
  if (bridge.concept) return "coach";
  const saved = readItem(STORE);
  // a link opens on the lead sheet (Practice, if that's where you were, shows it too)
  if (initialLink && saved !== "practice") return "study";
  // anything unknown (an old build's value, a typo) falls back to Study
  return (APP_MODES as readonly string[]).includes(saved ?? "") ? (saved as AppMode) : "study";
}

/**
 * The tab on screen (Study, Practice, Coach, Changes, Voicings), remembered between visits.
 *
 * `setMode` switches it. The band never stops (playback lives in App, not in any screen), and
 * where the browser supports the View Transitions API the lead sheet morphs from its Study frame
 * into the Practice frame (both carry `view-transition-name: lead-sheet`) while the rest
 * cross-fades. The screen's chunk is loaded first, so the transition captures the real screen,
 * not the "inking…" placeholder.
 */
export function useAppMode(bridge: BridgeLink, initialLink: DeepLink | null) {
  const [mode, setModeState] = useState<AppMode>(() => initialMode(bridge, initialLink));
  const setMode = useCallback(async (m: AppMode) => {
    const commit = () => {
      flushSync(() => setModeState(m));
      writeItem(STORE, m);
    };
    if (!document.startViewTransition || prefersReducedMotion()) return commit();
    if (m === "practice") await PracticeMode.preload().catch(() => {});
    if (m === "coach") await CoachPage.preload().catch(() => {});
    if (m === "changes") await ChangesPage.preload().catch(() => {});
    if (m === "voicings") await VoicingsPage.preload().catch(() => {});
    // The browser runs the update only after it has captured the old screen. If it can't
    // render a frame (a backgrounded or embedded tab), that never happens, so after a short
    // wait we switch anyway and drop the animation: the mode change must never hang on it.
    let done = false;
    const commitOnce = () => {
      if (done) return;
      done = true;
      commit();
    };
    const vt = document.startViewTransition(commitOnce);
    // A skipped transition rejects `ready`; that's expected here, not an error.
    vt.ready.catch(() => {});
    setTimeout(() => {
      if (done) return;
      commitOnce();
      vt.skipTransition();
    }, 400);
  }, []);
  return [mode, setMode] as const;
}
