import { BUNDLED_TUNES, generateMoves, type Tune } from "@reharm/theory-core";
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

/** Every accepted move on these tunes up to level 3, in a fixed order so the pick is stable. */
export function dailyCandidates(tunes: readonly Tune[]): DailyCandidate[] {
  return tunes
    .flatMap((tune) =>
      generateMoves(tune)
        .accepted.filter((m) => m.level <= MAX_LEVEL)
        .map((m) => ({ tuneId: tune.id, tuneTitle: tune.title, moveId: m.id, moveTitle: m.title, level: m.level })),
    )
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

/** Today's reharm as a link, or null when no tune offers a move. */
export function todaysReharm(now: Date = new Date(), tunes: readonly Tune[] = BUNDLED_TUNES): TodaysReharm | null {
  const pick = pickDaily(dailyCandidates(tunes), localPuzzleNumber(now, REHARM_EPOCH));
  return pick && { ...pick, search: writeDeepLink({ tune: pick.tuneId, level: pick.level, move: pick.moveId, play: true }) };
}
