import { MOOD_TUNES } from "@reharm/theory-core/moods";
import { describe, expect, it } from "vitest";
import { readDeepLink } from "../deepLink";
import { WEEK_TUNES, tuneOfWeek } from "./tuneOfWeek";

const day = (iso: string) => new Date(`${iso}T12:00:00`);

describe("tune of the week", () => {
  it("every entry names a real mood-library tune, in date order", () => {
    const slugs = new Set(MOOD_TUNES.map((t) => t.id.replace(/^mood-/, "")));
    for (const w of WEEK_TUNES) expect(slugs.has(w.slug), w.slug).toBe(true);
    const dates = WEEK_TUNES.map((w) => w.from);
    expect([...dates].sort()).toEqual(dates);
  });

  it("picks the newest entry that has started", () => {
    const list = [
      { from: "2026-01-05", slug: "twinkle", mood: "sad" as const, note: "a" },
      { from: "2026-01-12", slug: "ode-to-joy", mood: "jazz" as const, note: "b" },
    ];
    expect(tuneOfWeek(day("2026-01-04"), list)).toBeNull();
    expect(tuneOfWeek(day("2026-01-05"), list)?.slug).toBe("twinkle");
    expect(tuneOfWeek(day("2026-01-11"), list)?.slug).toBe("twinkle");
    expect(tuneOfWeek(day("2026-03-01"), list)?.slug).toBe("ode-to-joy");
  });

  it("?week opens that tune in its mood, ready to play", () => {
    const w = tuneOfWeek(day("2026-12-20"))!;
    const link = readDeepLink("?week", day("2026-12-20"));
    expect(link).toMatchObject({ tune: `mood-${w.slug}`, mood: w.mood, play: true });
  });

  it("an explicit tune wins over ?week, and ?week before the first entry is no link", () => {
    expect(readDeepLink("?week&tune=coop-blues", day("2026-12-20"))?.tune).toBe("coop-blues");
    expect(readDeepLink("?week", day("2020-01-01"))).toBeNull();
  });
});
