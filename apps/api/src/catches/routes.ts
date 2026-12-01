import { Hono } from "hono";
import { z } from "zod";

const CatchBody = z.object({
  tuneId: z.string().max(200).nullish(),
  moveId: z.string().min(1).max(200),
  ruleId: z.string().min(1).max(100),
  keyTonic: z.string().regex(/^[A-G][b#]?$/),
  level: z.number().int().min(1).max(4),
  bar: z.number().int().min(1).max(10_000),
  beat: z.number().min(1).max(16),
});

/** A flush from the client: sendBeacon on pagehide, or a timer while playing. */
const Batch = z.object({ catches: z.array(CatchBody).min(1).max(200) });

/**
 * /api/catches: the Harmony Catcher's fingerprint. Disabled in the read-only demo like /practice
 * (404 for reads; writes are already refused with 403 by the demo middleware).
 */
export function catchRoutes({ enabled }: { enabled: boolean }) {
  const r = new Hono();
  if (!enabled) {
    r.all("*", (c) => c.json({ error: "Catches aren't kept in the read-only demo." }, 404));
    return r;
  }
  const repo = () => import("../db/catchRepo");

  r.post("/", async (c) => {
    // sendBeacon posts text/plain, so parse the body whatever its content type says
    const json = await c.req.text().then((t) => JSON.parse(t) as unknown).catch(() => undefined);
    const res = Batch.safeParse(json);
    if (!res.success) return c.json({ error: res.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; ") }, 400);
    return c.json({ saved: (await repo()).recordCatches(res.data.catches) }, 201);
  });

  r.get("/summary", async (c) => c.json((await repo()).catchSummary()));

  return r;
}
