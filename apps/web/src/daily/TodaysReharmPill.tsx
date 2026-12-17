import { useEffect, useState } from "react";
import { dailyCandidates, dailyTunes, todaysReharm, type DailyCandidate, type TodaysReharm } from "./todaysReharm";

/**
 * Today's move, picked after first paint (it loads the mood tunes and runs the engine over every
 * tune with a melody) and again each local day.
 */
export function useTodaysReharm(): TodaysReharm | null {
  const [today, setToday] = useState<TodaysReharm | null>(null);
  useEffect(() => {
    let live = true;
    let timer = 0;
    let candidates: DailyCandidate[] | null = null;
    const arm = async () => {
      candidates ??= dailyCandidates(await dailyTunes());
      if (!live) return;
      setToday(todaysReharm(candidates));
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(run, next.getTime() - now.getTime() + 1000);
    };
    // a failed chunk load (offline) just leaves the daily out of the menu
    const run = () => void arm().catch(() => {});
    // after the first paint, so the engine run doesn't hold up the page
    const first = window.setTimeout(run, 0);
    return () => {
      live = false;
      clearTimeout(first);
      clearTimeout(timer);
    };
  }, []);
  return today;
}
