import { BUNDLED_TUNES, buildPathway, generateMoves, type Tune } from "@reharm/theory-core";
import { writeDeepLink } from "../deepLink";
import { localPuzzleNumber, REHARM_EPOCH } from "./dailyStatus";

/*
 * "Today's reharm" (v1-focus item 5): one move a day, the same for everyone on the same local
 * date, chosen from the engine's own accepted moves on the bundled tunes. The pick only chooses
 * which of the engine's moves to show; every note still comes from theory-core. The link it
 * builds is an ordinary reharm link (`?tune=…&level=…&move=…&play=1`), so Study opens on the move
 * with a ▶ prompt (audio needs a click).
 */

export interface DailyCandidate {
  tuneId: string;
  tuneTitle: string;
  moveId: string;
  moveTitle: string;
  level: 1 | 2 | 3 | 4;
}

export interface TodaysReharm extends DailyCandidate {
  /** The query string that opens it in Study. */
  search: string;
}

/** The dial levels a daily may use: L4 ("Out") is a later step, not a first impression. */
const MAX_LEVEL = 3;

/**
 * The tunes a daily may use: the bundled ones plus the Same Tune, New Mood tunes. Those load on
 * demand (`@reharm/theory-core/moods`), so they stay out of the entry chunk.
 */
export async function dailyTunes(): Promise<Tune[]> {
  return [...BUNDLED_TUNES, ...(await import("@reharm/theory-core/moods")).MOOD_TUNES];
}

/**
 * The moves up to level 3 on the tunes that ship a full melody, in a fixed order so the pick is
 * stable. A chords-only tune never makes the daily: the point is hearing the tune you know over the
 * new chords. A move counts only when the dial at its level plays it (the density caps leave some
 * accepted moves out), so the link lands on chords you actually hear.
 */
export function dailyCandidates(tunes: readonly Tune[]): DailyCandidate[] {
  return tunes
    .filter((tune) => tune.melodyCoverage === "full")
    .flatMap((tune) => {
      const { accepted } = generateMoves(tune);
      const played = new Map<number, Set<string>>();
      const plays = (level: number, id: string) => {
        if (!played.has(level)) played.set(level, new Set(buildPathway(accepted, level).map((m) => m.id)));
        return played.get(level)!.has(id);
      };
      return accepted
        .filter((m) => m.level <= MAX_LEVEL && plays(m.level, m.id))
        .map((m) => ({ tuneId: tune.id, tuneTitle: tune.title, moveId: m.id, moveTitle: m.title, level: m.level }));
    })
    .sort((a, b) => (a.tuneId === b.tuneId ? a.moveId.localeCompare(b.moveId) : a.tuneId.localeCompare(b.tuneId)));
}

/** A small integer hash (mulberry32's mixing step): the same number always lands on the same index. */
function mix(n: number): number {
  let t = (n + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (t ^ (t >>> 14)) >>> 0;
}

/** The move for puzzle number `n`; consecutive days never repeat a move while there are two or more. */
export function pickDaily(candidates: readonly DailyCandidate[], n: number): DailyCandidate | null {
  if (candidates.length === 0) return null;
  const i = mix(n) % candidates.length;
  if (candidates.length > 1 && n > 1 && i === mix(n - 1) % candidates.length) return candidates[(i + 1) % candidates.length];
  return candidates[i];
}

/** Today's reharm (from `dailyCandidates`) as a link, or null when no tune offers a move. */
export function todaysReharm(candidates: readonly DailyCandidate[], now: Date = new Date()): TodaysReharm | null {
  const pick = pickDaily(candidates, localPuzzleNumber(now, REHARM_EPOCH));
  return pick && { ...pick, search: writeDeepLink({ tune: pick.tuneId, level: pick.level, move: pick.moveId, play: true }) };
}
