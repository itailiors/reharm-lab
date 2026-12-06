import { useSyncExternalStore } from "react";
import { readItem, writeItem } from "../storage";

/*
 * Progressive disclosure (v1-focus item 2). A first visit leads with Study and Coach; Practice,
 * Voicings, Changes, the X-ray and the solo heatmap wait under "⋯ More tools", which is always on
 * screen (nothing is locked). Once you have *heard* a reharm (one full pass of the band with
 * moves on the sheet, or Before/After flipped while it plays), the folded heatmap panel comes back
 * to Study and the More tools pill carries a dot until you open it once.
 *
 * Stage, kept in `reharm.moreTools`: "new" (nothing heard yet) → "heard" (dot on) → "seen".
 * A returning player (any saved Reharm Lab setting from before this feature) starts at "seen".
 */
type MoreToolsStage = "new" | "heard" | "seen";

const KEY = "reharm.moreTools";
const STAGES: readonly MoreToolsStage[] = ["new", "heard", "seen"];

/** Any other saved Reharm Lab setting means this browser has been here before (Reharm Daily's own history key, with a colon, doesn't count). */
function hasEarlierVisit(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k !== KEY && /^reharm\./.test(k)) return true;
    }
  } catch {
    /* storage unavailable: treat as a first visit */
  }
  return false;
}

/** The stage a page load starts on: read once, before the app writes anything of its own. */
export function initialStage(stored: string | null, earlierVisit: boolean): MoreToolsStage {
  if ((STAGES as readonly string[]).includes(stored ?? "")) return stored as MoreToolsStage;
  return earlierVisit ? "seen" : "new";
}

let stage: MoreToolsStage = initialStage(readItem(KEY), hasEarlierVisit());
const listeners = new Set<() => void>();

function setStage(next: MoreToolsStage) {
  if (STAGES.indexOf(next) <= STAGES.indexOf(stage)) return; // it only moves forward
  stage = next;
  writeItem(KEY, next);
  listeners.forEach((l) => l());
}

/** A reharm was heard: the extra tools surface (no-op once they have). */
export const markReharmHeard = () => setStage("heard");
/** The More tools menu was opened: the dot goes. */
export const markMoreToolsSeen = () => {
  if (stage === "heard") setStage("seen");
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useMoreToolsStage(): MoreToolsStage {
  return useSyncExternalStore(subscribe, () => stage);
}
