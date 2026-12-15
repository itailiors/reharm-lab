import { useEffect, useState } from "react";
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

