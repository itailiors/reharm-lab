import { z } from "zod";

/** Fields every practice-history and catch body shares. */
export const field = {
  /** The chart id (never a transposed `base@Key` one); null for off-tune drills. */
  tuneId: z.string().max(200).nullish(),
  moveId: z.string().min(1).max(200),
  ruleId: z.string().min(1).max(100),
  /** A key as the client spells it; the repos normalise it (C, Db, D … B). */
  keyTonic: z.string().regex(/^[A-G][b#]?$/),
};

/** A zod failure as one readable line: `field: message; other: message`. */
export const issues = (err: z.ZodError) => err.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; ");
