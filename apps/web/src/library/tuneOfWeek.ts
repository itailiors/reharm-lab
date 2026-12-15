import type { MoodId } from "@reharm/theory-core";

/*
 * Tune of the week: the Same Tune, New Mood tune from the newest Reharm video, so a viewer who taps the
 * link in the bio lands on exactly what they just heard. One stable address does it all,
 * `itailiors.github.io/reharm-lab/?week`, and this list decides where it goes: the newest entry whose
 * `from` date has come. To change the week, add a line here (a tune from the mood library, by slug).
 */
export interface WeekTune {
  /** First day it's the tune of the week, `YYYY-MM-DD`, in the viewer's own time zone. */
  from: string;
  /** A mood-library tune's slug (its id without `mood-`). */
  slug: string;
  mood: MoodId;
  /** A few words on what the video showed, for the More tools hint and the moods page. */
  note: string;
}

export const WEEK_TUNES: readonly WeekTune[] = [
  { from: "2026-12-14", slug: "jingle-bells", mood: "bittersweet", note: "Jingle Bells with the minor four" },
  { from: "2026-12-28", slug: "auld-lang-syne", mood: "bittersweet", note: "Auld Lang Syne, happy and sad at once" },
];

const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** The week's tune on `today`: the newest entry already started, or null before the first one. */
export function tuneOfWeek(today: Date = new Date(), list: readonly WeekTune[] = WEEK_TUNES): WeekTune | null {
  const day = isoDay(today);
  return list.filter((w) => w.from <= day).reduce<WeekTune | null>((best, w) => (!best || w.from >= best.from ? w : best), null);
}
