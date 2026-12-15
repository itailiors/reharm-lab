import { useEffect, useState } from "react";
import { trackEvent } from "../analytics";
import { todaysReharm, type TodaysReharm } from "./todaysReharm";

/** Today's move, picked after first paint (it runs the engine over the bundled tunes) and again each local day. */
export function useTodaysReharm(): TodaysReharm | null {
  const [today, setToday] = useState<TodaysReharm | null>(null);
  useEffect(() => {
    let timer = 0;
    const arm = () => {
      setToday(todaysReharm());
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(arm, next.getTime() - now.getTime() + 1000);
    };
    // after the first paint, so the engine run doesn't hold up the page
    const first = window.setTimeout(arm, 0);
    return () => {
      clearTimeout(first);
      clearTimeout(timer);
    };
  }, []);
  return today;
}

/**
 * "Today's reharm" (v1-focus item 5): one date-seeded move from the engine, linked into Study with
 * the dial set, the move open and a ▶ prompt ready. A plain link, so it works on every tab and can be
 * copied; the Reharm Daily hub stays a separate one-way bridge.
 */
export function TodaysReharmPill() {
  const today = useTodaysReharm();
  if (!today) return null;
  return (
    <a
      href={`${window.location.pathname}${today.search}`}
      data-todays-reharm
      aria-label={`Today's reharm: ${today.moveTitle} on ${today.tuneTitle}, ready to play`}
      title={`${today.moveTitle} on ${today.tuneTitle} (level ${today.level}): opens ready to play`}
      onClick={() => trackEvent("Today's reharm")}
      className="inline-flex min-h-0 cursor-pointer items-center gap-1.5 rounded-full border-2 border-ink px-3 py-0.5 font-marker text-ink no-underline hover:-rotate-1 hover:bg-paper-shade pointer-coarse:min-h-11"
    >
      <span aria-hidden>☀</span>
      Today's reharm
    </a>
  );
}
