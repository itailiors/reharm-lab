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

/** A melody the player entered: the notes of a tune's head, in bars and beats. */
export const melodyBody = z.object({
  notes: z
    .array(
      z.object({
        at: z.object({ bar: z.number().int().min(1).max(999), beat: z.number().min(1).max(16) }),
        beats: z.number().gt(0).max(64),
        pitch: z.string().regex(/^[A-G](#|b){0,2}[1-7]$/),
      }),
    )
    .max(4000),
});

/** Changes typed on the front door: the parser itself says what's wrong with the text. */
export const chartBody = z.object({
  title: z.string().max(80),
  text: z.string().max(20_000),
});

/** A zod failure as one readable line: `field: message; other: message`. */
export const issues = (err: z.ZodError) => err.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; ");
