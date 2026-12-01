import { CATCHABLE_RULES, KEYS } from "@reharm/theory-core";
import { describe, expect, it } from "vitest";
import { createCatchQueue, demoCatchSummary, type CatchWrite } from "./catches";
import fixture from "./demoCatches.json";

const stamp = (bar: number): CatchWrite => ({ tuneId: "coop-blues", moveId: `modal.backdoorTwoFive@${bar}.1`, ruleId: "modal.backdoorTwoFive", keyTonic: "F", level: 3, bar, beat: 1 });

describe("the catch queue (sendBeacon batches)", () => {
  it("sends what's queued as one { catches } batch and empties", () => {
    const sent: string[] = [];
    const q = createCatchQueue((b) => (sent.push(b), true));
    q.add(stamp(10));
    q.add(stamp(14));
    q.flush();
    expect(sent.map((b) => JSON.parse(b))).toEqual([{ catches: [stamp(10), stamp(14)] }]);
    expect(q.pending()).toBe(0);
    q.flush();
    expect(sent).toHaveLength(1); // nothing queued, nothing sent
  });

  it("keeps the stamps when the browser refuses the beacon, and splits big queues", () => {
    let accept = false;
    const sent: string[] = [];
    const q = createCatchQueue((b) => (accept && sent.push(b), accept));
    for (let bar = 1; bar <= 150; bar++) q.add(stamp(bar));
    q.flush();
    expect(q.pending()).toBe(150);
    accept = true;
    q.flush();
    expect(sent.map((b) => JSON.parse(b).catches.length)).toEqual([100, 50]);
    expect(q.pending()).toBe(0);
  });
});

describe("the awaited flush (before the passport reads the summary)", () => {
  it("sends everything, and puts a refused batch back in order", async () => {
    const q = createCatchQueue(() => true);
    for (const bar of [1, 2, 3]) q.add(stamp(bar));
    await q.flushAwaited(async () => false);
    expect(q.pending()).toBe(3);
    const sent: string[] = [];
    await q.flushAwaited(async (b) => (sent.push(b), true));
    expect(sent.map((b) => JSON.parse(b).catches.map((c: CatchWrite) => c.bar))).toEqual([[1, 2, 3]]);
    expect(q.pending()).toBe(0);
  });
});

describe("the demo's sample fingerprint", () => {
  it("is labelled a sample and tallies the fixture", async () => {
    const s = await demoCatchSummary(Date.UTC(2026, 11, 1));
    expect(s.sample).toBe(true);
    expect(s.total).toBe(fixture.catches.reduce((n, c) => n + c.count, 0));
    expect(s.cells).toHaveLength(fixture.catches.length);
    for (const c of fixture.catches) expect(s.cells.find((x) => x.ruleId === c.ruleId && x.keyTonic === c.keyTonic)?.count).toBe(c.count);
    expect(s.neverCaught.length).toBeGreaterThan(0); // the panel's "never caught" list has something to show
  });

  it("uses only catchable rules and normalised keys", () => {
    for (const c of fixture.catches) {
      expect(CATCHABLE_RULES).toContain(c.ruleId);
      expect(KEYS).toContain(c.keyTonic);
    }
  });
});
