/*
 * The tempo ladder for "Loop one tricky bar": the bar loops on its own, starting slow, and each time you
 * say you nailed it the band steps up a rung, until it's back at the tune's own tempo. Miss and it steps
 * down one. Pure and deterministic, so the rungs are the same for a given tempo every time.
 */

/** Rungs as a share of the tune's tempo: slow enough to think, then up in even steps to full speed. */
const RUNGS = [0.6, 0.7, 0.8, 0.9, 1] as const;
const MIN_BPM = 40;

export interface Ladder {
  /** bpm of each rung, slowest first; the last is the tune's own tempo. */
  steps: number[];
  rung: number;
  /** Reached the top and nailed it there. */
  done: boolean;
}

export function startLadder(target: number): Ladder {
  const steps = [...new Set(RUNGS.map((r) => Math.max(MIN_BPM, Math.round(target * r))))];
  if (steps[steps.length - 1] !== Math.round(target)) steps.push(Math.round(target));
  return { steps, rung: 0, done: false };
}

/** You nailed this pass: up one rung, or done at the top. */
export function nailed(l: Ladder): Ladder {
  return l.rung >= l.steps.length - 1 ? { ...l, done: true } : { ...l, rung: l.rung + 1 };
}

/** Too fast: down one rung (never below the first). */
export function slower(l: Ladder): Ladder {
  return { ...l, rung: Math.max(0, l.rung - 1), done: false };
}

export const ladderBpm = (l: Ladder) => l.steps[l.rung];
