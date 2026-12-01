import { describe, expect, it } from "vitest";
import { LINE_VOICES } from "@reharm/theory-core";
import { LEVELS } from "../../design/tokens";
import { CHIP, COPY_MAX, GHOST_SENTENCE, LINE_WHAT, lineExplain, levelSentence, TOUR_HINT, TOUR_LINK, TOUR_STEPS } from "./lineCopy";

/*
 * The plain explanation (lab DECISIONS.md 2026-12-01: "better explanation"): one short sentence
 * per state, no bare jargon. Pure strings, so this is the whole check.
 */
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter(Boolean);
const JARGON = /guide tone|voice[- ]leading|tritone|chromatic|tension|resolution|reharmoni[sz]/i;

function plainSentence(s: string, label: string) {
  expect(sentences(s), label).toHaveLength(1);
  expect(s, label).toMatch(/[.!?]$/);
  expect(s.length, `${label}: ${s.length} chars`).toBeLessThanOrEqual(COPY_MAX);
  expect(s, label).not.toMatch(JARGON);
}

describe("the line's plain explanation", () => {
  it("has exactly one short, plain sentence for every dial level", () => {
    for (const { level, label } of LEVELS) {
      const s = levelSentence(level);
      plainSentence(s, `L${level}`);
      expect(s.startsWith(`${label}: `), s).toBe(true);
    }
    expect(new Set(LEVELS.map((l) => levelSentence(l.level))).size).toBe(LEVELS.length);
  });

  it("has exactly one for what the line is, per voice", () => {
    for (const v of LINE_VOICES) plainSentence(LINE_WHAT[v], v);
  });

  it("has exactly one for what the faint dashed line means", () => {
    plainSentence(GHOST_SENTENCE, "ghost");
    expect(GHOST_SENTENCE).toMatch(/dashed/);
  });

  it("clamps an out-of-range level to the dial", () => {
    expect(levelSentence(-1)).toBe(levelSentence(0));
    expect(levelSentence(9)).toBe(levelSentence(4));
  });

  it("says what the line is, then what the dial does, and the ghost only when one is drawn", () => {
    expect(lineExplain("3rd", 2, false)).toEqual([LINE_WHAT["3rd"], levelSentence(2)]);
    expect(lineExplain("tenor", 3, true)).toEqual([LINE_WHAT.tenor, levelSentence(3), GHOST_SENTENCE]);
  });
});

describe("the chip and the walkthrough's words", () => {
  it("the chip says plainly what it does", () => {
    expect(CHIP.show).toMatch(/^Show/);
    expect(CHIP.hide).toMatch(/^Hide/);
    plainSentence(CHIP.showTitle, "chip title");
  });

  it("has 3-4 steps, each a titled single sentence", () => {
    expect(TOUR_STEPS.length).toBeGreaterThanOrEqual(3);
    expect(TOUR_STEPS.length).toBeLessThanOrEqual(4);
    for (const [i, s] of TOUR_STEPS.entries()) {
      expect(s.title.length, `step ${i}`).toBeGreaterThan(0);
      plainSentence(s.body, `step ${i}`);
    }
    expect(TOUR_LINK).toBe("How it works");
    expect(TOUR_HINT.length).toBeLessThanOrEqual(COPY_MAX);
  });
});
