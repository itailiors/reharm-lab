import { summariseCatches, type Catch, type CatchRecord, type CatchSummary } from "@reharm/theory-core";
import { DEMO } from "../demo";
import { reportApiUnreachable } from "./apiStatus";

/*
 * Harmony Catcher stamps (docs/plans/harmony-catcher.md, 7e): every move the player comps unasked
 * is queued here and flushed to `POST /api/catches` in batches, through sendBeacon so a closing tab
 * can't cancel it. Catches are a fingerprint only, never SM-2.
 *
 * The static demo has no API and writes nothing (rule 11): stamps are dropped, and the passport's
 * "Your vocabulary" reads a seeded sample (demoCatches.json), always labelled as one.
 */

/** A stamp as filed. `tuneId` is the chart id (`chartId`), never a transposed one. */
export interface CatchWrite extends Pick<Catch, "moveId" | "ruleId" | "keyTonic" | "level" | "bar" | "beat"> {
  tuneId: string;
}

export interface CatchQueue {
  add(c: CatchWrite): void;
  /** Send what's queued. Kept for the next flush if the browser refuses the beacon. */
  flush(): void;
  /** The same, through a sender that can be awaited (before reading the summary back). */
  flushAwaited(send: (body: string) => Promise<boolean>): Promise<void>;
  pending(): number;
}

/** The most one beacon carries (the API takes up to 200; beacons are capped at ~64 KB). */
const BATCH = 100;

export function createCatchQueue(send: (body: string) => boolean): CatchQueue {
  let queue: CatchWrite[] = [];
  return {
    add: (c) => void queue.push(c),
    flush() {
      while (queue.length) {
        const batch = queue.slice(0, BATCH);
        if (!send(JSON.stringify({ catches: batch }))) return;
        queue = queue.slice(batch.length);
      }
    },
    async flushAwaited(sendNow) {
      while (queue.length) {
        const batch = queue.slice(0, BATCH);
        queue = queue.slice(batch.length); // taken now, so a timer flush meanwhile can't send it twice
        if (!(await sendNow(JSON.stringify({ catches: batch })))) {
          queue = [...batch, ...queue];
          return;
        }
      }
    },
    pending: () => queue.length,
  };
}

const FLUSH_MS = 10_000;
let live: CatchQueue | null = null;

function queue(): CatchQueue {
  if (live) return live;
  // a plain string goes as text/plain (CORS-safelisted, never refused); the route parses it as JSON
  live = createCatchQueue((body) => navigator.sendBeacon("/api/catches", body));
  const q = live;
  window.addEventListener("pagehide", () => q.flush());
  setInterval(() => q.flush(), FLUSH_MS);
  return q;
}

/** File one stamp. A no-op in the static demo, which never writes. */
export function recordCatch(c: CatchWrite): void {
  if (DEMO || typeof window === "undefined") return;
  queue().add(c);
}

// ── reads ──

interface DemoFixture {
  catches: { ruleId: string; keyTonic: string; count: number; daysAgo: number }[];
}

/** The demo's sample fingerprint, as `summariseCatches` sees it: each fixture row spread into its catches. */
export async function demoCatchSummary(now = Date.now()): Promise<CatchSummary> {
  const f = (await import("./demoCatches.json")).default as DemoFixture;
  const rows: CatchRecord[] = f.catches.flatMap((c) =>
    Array.from({ length: c.count }, (_, i) => ({ ruleId: c.ruleId, keyTonic: c.keyTonic, createdAt: now - (c.daysAgo + i) * 86_400_000 })),
  );
  return { ...summariseCatches(rows), sample: true };
}

/** The passport's "Your vocabulary". Null when the API can't be reached. */
export async function fetchCatchSummary(): Promise<CatchSummary | null> {
  if (DEMO) return demoCatchSummary();
  let res: Response;
  try {
    // stamps from this sitting first, and awaited: a beacon could land after the read
    if (live) await live.flushAwaited((body) => fetch("/api/catches", { method: "POST", body, keepalive: true }).then((r) => r.ok, () => false));
    res = await fetch("/api/catches/summary");
  } catch {
    reportApiUnreachable();
    return null;
  }
  if (!res.ok) {
    if (res.status >= 500) reportApiUnreachable();
    return null;
  }
  return (await res.json()) as CatchSummary;
}
