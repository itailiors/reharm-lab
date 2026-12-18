import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/*
 * Limits on the chord reader, the one route that spends money on every request: a number of pages per
 * visitor per day (in memory: a restart forgives everyone) and a hard monthly budget in dollars,
 * estimated from each call's token usage and kept in a small JSON file so a restart doesn't reset it.
 * The Anthropic Console's own spending limit is the backstop behind both.
 */

export interface QuotaOptions {
  /** Pages one visitor may send per UTC day. */
  perVisitorPerDay: number;
  /** Estimated dollars the reader may spend per UTC calendar month. */
  monthlyUsd: number;
  /** Where the month's spend is kept; in memory only when absent (tests, a throwaway server). */
  usageFile?: string;
  now?: () => number;
}

/** List prices per million tokens [input, output]. An unknown model (a refusal fallback) is priced high, never free. */
const PRICES: Record<string, [number, number]> = {
  "claude-haiku-5-5": [0.1, 0.5],
  "claude-sonnet-5-5": [2, 10],
};
const UNKNOWN_PRICE: [number, number] = [5, 25];

export function callCostUsd(model: string, usage: { input_tokens: number; output_tokens: number }): number {
  const [inp, out] = PRICES[model] ?? UNKNOWN_PRICE;
  return (usage.input_tokens * inp + usage.output_tokens * out) / 1_000_000;
}

/**
 * Whether `file` sits on a mounted volume rather than the container's own disk, from Linux's
 * /proc/self/mountinfo: the deepest mount point above it must not be "/". A container's own disk is
 * writable too, but a redeploy wipes it, and the monthly cap with it. null when it can't be told
 * (not Linux): then nothing is claimed either way.
 */
export function onVolume(file: string, mountinfo?: string): boolean | null {
  let info = mountinfo;
  if (info === undefined) {
    try {
      info = readFileSync("/proc/self/mountinfo", "utf8");
    } catch {
      return null;
    }
  }
  const dir = path.posix.resolve(path.posix.dirname(file));
  const points = info.split("\n").map((l) => l.split(" ")[4]).filter((m): m is string => !!m);
  const under = points.filter((m) => m === "/" || dir === m || dir.startsWith(`${m}/`));
  if (!under.length) return null;
  return under.reduce((a, b) => (b.length > a.length ? b : a)) !== "/";
}

export type QuotaRefusal = { reason: "visitor" | "monthly"; message: string };

/**
 * Set aside for every page being read until its real cost is known, so pages read at the same moment
 * can't all slip under the budget: about a 4-page PDF read by Haiku and then by Sonnet.
 */
export const RESERVE_USD = 0.1;

export class ReadQuota {
  private visitors = new Map<string, { day: string; count: number }>();
  private spend: { month: string; usd: number };
  /** Pages being read right now; each holds RESERVE_USD of the budget. */
  private inFlight = 0;
  private readonly now: () => number;
  /** Whether the month's spend could be written to `usageFile` (checked at start, then on every spend). */
  private saved = false;

  constructor(private readonly opts: QuotaOptions) {
    this.now = opts.now ?? Date.now;
    this.spend = { month: this.month(), usd: 0 };
    if (opts.usageFile) {
      try {
        const saved = JSON.parse(readFileSync(opts.usageFile, "utf8")) as { month?: unknown; usd?: unknown };
        if (saved.month === this.spend.month && typeof saved.usd === "number" && saved.usd >= 0) this.spend.usd = saved.usd;
      } catch {
        // no file yet, or an unreadable one: start the month at zero
      }
      // write it now, so a path that can't be written (a missing or read-only volume) shows at start and in
      // /api/health instead of silently forgetting the month's spend at the next restart
      this.save();
    }
  }

  /** Where the month's spend lives: "saved" (the file is writable), "not saved" (it isn't), or "memory" (no file). */
  get usage(): "saved" | "not saved" | "memory" {
    return !this.opts.usageFile ? "memory" : this.saved ? "saved" : "not saved";
  }

  private save() {
    if (!this.opts.usageFile) return;
    try {
      mkdirSync(path.dirname(this.opts.usageFile), { recursive: true });
      writeFileSync(this.opts.usageFile, JSON.stringify(this.spend));
      this.saved = true;
    } catch (err) {
      this.saved = false;
      console.error("[read-chart] couldn't save the month's spend", err instanceof Error ? err.message : err);
    }
  }

  private day = () => new Date(this.now()).toISOString().slice(0, 10);
  private month = () => new Date(this.now()).toISOString().slice(0, 7);

  /**
   * Counts one page for this visitor and sets aside RESERVE_USD; null when it may be read, else why not.
   * Call before spending anything, and `done()` once the page is finished, read or not.
   */
  take(visitor: string): QuotaRefusal | null {
    if (this.spend.month !== this.month()) this.spend = { month: this.month(), usd: 0 };
    if (this.spend.usd + (this.inFlight + 1) * RESERVE_USD > this.opts.monthlyUsd) {
      return { reason: "monthly", message: "The chord reader has used up this month's budget. Type the chords in, or try again next month." };
    }
    const day = this.day();
    // forget earlier days so the map can't grow without bound
    if (this.visitors.size > 10_000) for (const [k, v] of this.visitors) if (v.day !== day) this.visitors.delete(k);
    const seen = this.visitors.get(visitor);
    const count = seen?.day === day ? seen.count : 0;
    if (count >= this.opts.perVisitorPerDay) {
      return { reason: "visitor", message: `That's ${this.opts.perVisitorPerDay} pages today, the daily limit. Type the chords in, or come back tomorrow.` };
    }
    this.visitors.set(visitor, { day, count: count + 1 });
    this.inFlight++;
    return null;
  }

  /** The page `take()` let through is finished: its reserve is released. `charged` false gives the visitor the page back (no model call ran). */
  done(visitor: string, charged: boolean) {
    this.inFlight = Math.max(0, this.inFlight - 1);
    if (charged) return;
    const seen = this.visitors.get(visitor);
    if (seen && seen.count > 0) seen.count--;
  }

  /** Adds one model call's estimated cost to the month. */
  spent(usd: number) {
    if (this.spend.month !== this.month()) this.spend = { month: this.month(), usd: 0 };
    this.spend.usd += usd;
    this.save();
  }
}
