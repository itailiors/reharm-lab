import { describe, expect, it } from "vitest";
import { BUNDLED_TUNES } from "../src";
import { MOOD_TUNES } from "../src/moodLibrary";
import { nextOnShelf, shelfScore, tuneShelf } from "../src/shelf";

const shelf = tuneShelf([...BUNDLED_TUNES, ...MOOD_TUNES]);
const byTitle = (title: string) => shelf.find((t) => t.title === title)!;

describe("the tune shelf, easy to advanced", () => {
  it("orders by the chart: nursery tunes first, the standards and the bebop blues last", () => {
    expect(shelf).toHaveLength(BUNDLED_TUNES.length + MOOD_TUNES.length);
    const scores = shelf.map((t) => t.score);
    expect(scores).toEqual([...scores].sort((a, b) => a - b));
    expect(shelf.slice(0, 3).map((t) => t.step)).toEqual(["easy", "easy", "easy"]);
    for (const title of ["Mary Had a Little Lamb", "Row, Row, Row Your Boat", "Twinkle, Twinkle, Little Star"]) expect(byTitle(title).step).toBe("easy");
    for (const title of ["Co-op Blues", "I Got Rhythm", "On the Sunny Side of the Street"]) expect(byTitle(title).step).toBe("advanced");
    expect(shelf.slice(-3).map((t) => t.step)).toEqual(["advanced", "advanced", "advanced"]);
  });

  it("a tune with more degrees, chord types, bars or tempo never scores lower", () => {
    const twinkle = BUNDLED_TUNES.concat(MOOD_TUNES).find((t) => t.title.startsWith("Twinkle"))!;
    expect(shelfScore({ ...twinkle, tempo: twinkle.tempo + 40 })).toBeGreaterThan(shelfScore(twinkle));
    expect(shelfScore({ ...twinkle, tempo: 60 })).toBe(shelfScore({ ...twinkle, tempo: 100 }));
  });

  it("says which moves each tune teaches, and which are new on the way up", () => {
    for (const t of shelf) {
      expect(t.teaches.length, t.title).toBeGreaterThan(0);
      for (const b of t.brings) expect(t.teaches).toContain(b);
    }
    // every move named on the shelf is brought in exactly once
    const brought = shelf.flatMap((t) => t.brings);
    expect(new Set(brought).size).toBe(brought.length);
    expect(new Set(brought)).toEqual(new Set(shelf.flatMap((t) => t.teaches)));
    expect(shelf[0].brings).toEqual(shelf[0].teaches);
  });

  it("next is the first tune you haven't kept", () => {
    expect(nextOnShelf(shelf, new Set())).toBe(shelf[0]);
    expect(nextOnShelf(shelf, new Set([shelf[0].id, shelf[2].id]))).toBe(shelf[1]);
    expect(nextOnShelf(shelf, new Set(shelf.map((t) => t.id)))).toBeNull();
  });
});
