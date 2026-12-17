import { buildPathway } from "./pathway";
import { generateMoves } from "./engine";
import { RULES } from "./ruleset";
import { formBars } from "./time";
import type { Tune } from "./types";

/*
 * The tune shelf (Duet backlog item 8): the clear route for people who want to be told what's next.
 * Tunes from easy to advanced, each bringing in a few moves; the next one is the first you haven't
 * kept a version of. The order comes from the chart itself, never from a hand-kept list:
 *
 *   score = distinct degrees + 2 × chord types beyond two + bars / 16 + tempo above 100 / 40
 *
 * Distinct degrees and chord types are how much harmony there is to hear and voice; length and
 * tempo are how much there is to play. Twinkle (I, IV, V in triads) is near 4; a bebop blues
 * (ten degrees, five chord types, fast) is near 18.
 */

export type ShelfStep = "easy" | "medium" | "advanced";

export interface ShelfTune {
  id: string;
  title: string;
  step: ShelfStep;
  score: number;
  /** The moves the dial plays on it at level 2, by rule name, in the order they come. */
  teaches: string[];
  /** Of those, the ones no easier tune on the shelf teaches: what it brings in. */
  brings: string[];
}

/** The dial level the shelf describes (and opens its tunes at): the first with more than one kind of move. */
export const SHELF_LEVEL = 2;
const MEDIUM_FROM = 5;
const ADVANCED_FROM = 12;

export function shelfScore(tune: Tune): number {
  const degrees = new Set(tune.harmony.map((c) => c.analysis?.roman ?? `${c.root}${c.quality}`)).size;
  const types = new Set(tune.harmony.map((c) => c.quality)).size;
  return degrees + 2 * Math.max(0, types - 2) + formBars(tune) / 16 + Math.max(0, tune.tempo - 100) / 40;
}

const stepOf = (score: number): ShelfStep => (score >= ADVANCED_FROM ? "advanced" : score >= MEDIUM_FROM ? "medium" : "easy");
const ruleName = (id: string) => RULES.find((r) => r.id === id)?.name ?? id;

/** The tunes in shelf order, easiest first (ties by id, never by locale, so the order never shifts). */
export function tuneShelf(tunes: readonly Tune[]): ShelfTune[] {
  const seen = new Set<string>();
  return tunes
    .map((tune) => ({ tune, score: shelfScore(tune) }))
    .sort((a, b) => a.score - b.score || (a.tune.id < b.tune.id ? -1 : a.tune.id > b.tune.id ? 1 : 0))
    .map(({ tune, score }) => {
      const played = buildPathway(generateMoves(tune).accepted, SHELF_LEVEL);
      const teaches = [...new Set(played.map((m) => ruleName(m.ruleId)))];
      const brings = teaches.filter((n) => !seen.has(n));
      teaches.forEach((n) => seen.add(n));
      return { id: tune.id, title: tune.title, step: stepOf(score), score, teaches, brings };
    });
}

/** The first tune on the shelf you haven't kept a version of, or null once you've kept them all. */
export function nextOnShelf(shelf: readonly ShelfTune[], kept: ReadonlySet<string>): ShelfTune | null {
  return shelf.find((t) => !kept.has(t.id)) ?? null;
}
