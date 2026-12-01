import { normaliseKey, summariseCatches } from "@reharm/theory-core";
import { eq } from "drizzle-orm";
import { getDb, persist } from "./client";
import { catches, tunes } from "./schema";

export interface CatchInput {
  tuneId?: string | null;
  moveId: string;
  ruleId: string;
  keyTonic: string;
  level: number;
  bar: number;
  beat: number;
}

/** File a batch of Harmony Catcher stamps (one flush from the client). Fingerprint only: no SM-2. */
export function recordCatches(input: readonly CatchInput[], now = new Date()) {
  const db = getDb();
  const known = new Map<string, boolean>();
  const tuneOrNull = (id?: string | null) => {
    if (!id) return null;
    if (!known.has(id)) known.set(id, !!db.select({ id: tunes.id }).from(tunes).where(eq(tunes.id, id)).get());
    return known.get(id) ? id : null;
  };
  if (input.length) {
    db.insert(catches)
      .values(input.map((c) => ({ ...c, tuneId: tuneOrNull(c.tuneId), keyTonic: normaliseKey(c.keyTonic), createdAt: now })))
      .run();
    persist();
  }
  return input.length;
}

/** The passport's "Your vocabulary": catch counts per rule × key, and the rules never caught. */
export function catchSummary() {
  const rows = getDb().select({ ruleId: catches.ruleId, keyTonic: catches.keyTonic, createdAt: catches.createdAt }).from(catches).all();
  return summariseCatches(rows);
}
