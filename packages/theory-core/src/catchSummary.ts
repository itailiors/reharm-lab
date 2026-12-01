import { RULES } from "./ruleset";
import { normaliseKey } from "./srs";

/*
 * The Harmony Catcher's fingerprint (docs/plans/harmony-catcher.md, 7e–7f): which of the engine's
 * moves you reach for unasked, and in which keys. Catches are a tally, never SM-2 (that stays with
 * graded Coach runs). The API's `GET /api/catches/summary` and the static demo's sample both build
 * the summary here, so the passport reads one shape.
 */

/** One stored catch, as the summary needs it. */
export interface CatchRecord {
  ruleId: string;
  keyTonic: string;
  createdAt: Date | string | number;
}

export interface CatchCell {
  ruleId: string;
  /** Normalised spelling (C, Db, D … B), like practice history. */
  keyTonic: string;
  count: number;
  /** Epoch ms of the newest catch in this cell. */
  lastAt: number;
}

export interface CatchSummary {
  /** Every (rule, key) caught at least once, most-caught rule first, then by key. */
  cells: CatchCell[];
  /** Per rule: total catches and how many keys, most-caught first. */
  rules: { ruleId: string; total: number; keys: number; lastAt: number }[];
  /** Catchable rules with no catch yet, in rule order: the "never caught" list. */
  neverCaught: string[];
  total: number;
  /** True when this is the demo's made-up sample, not anyone's real playing. */
  sample?: boolean;
}

/** One-note-on-top is about the melody over the chords, so comping never catches it (harmonyCatcher.ts). */
export const CATCHABLE_RULES: readonly string[] = RULES.map((r) => r.id).filter((id) => id !== "melody.oneNoteOnTop");

const ms = (t: Date | string | number) => new Date(t).getTime();

export function summariseCatches(rows: readonly CatchRecord[]): CatchSummary {
  const cells = new Map<string, CatchCell>();
  for (const r of rows) {
    const keyTonic = normaliseKey(r.keyTonic);
    const k = `${r.ruleId}|${keyTonic}`;
    const cell = cells.get(k) ?? { ruleId: r.ruleId, keyTonic, count: 0, lastAt: 0 };
    cell.count++;
    cell.lastAt = Math.max(cell.lastAt, ms(r.createdAt));
    cells.set(k, cell);
  }
  const byRule = new Map<string, { ruleId: string; total: number; keys: number; lastAt: number }>();
  for (const c of cells.values()) {
    const r = byRule.get(c.ruleId) ?? { ruleId: c.ruleId, total: 0, keys: 0, lastAt: 0 };
    r.total += c.count;
    r.keys++;
    r.lastAt = Math.max(r.lastAt, c.lastAt);
    byRule.set(c.ruleId, r);
  }
  const rules = [...byRule.values()].sort((a, b) => b.total - a.total || b.lastAt - a.lastAt || a.ruleId.localeCompare(b.ruleId));
  const order = new Map(rules.map((r, i) => [r.ruleId, i]));
  return {
    cells: [...cells.values()].sort((a, b) => order.get(a.ruleId)! - order.get(b.ruleId)! || a.keyTonic.localeCompare(b.keyTonic)),
    rules,
    neverCaught: CATCHABLE_RULES.filter((id) => !byRule.has(id)),
    total: rows.length,
  };
}
