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
    if (!this.opts.usageFile) return;
    try {
      mkdirSync(path.dirname(this.opts.usageFile), { recursive: true });
      writeFileSync(this.opts.usageFile, JSON.stringify(this.spend));
    } catch (err) {
      console.error("[read-chart] couldn't save the month's spend", err instanceof Error ? err.message : err);
    }
  }
}
