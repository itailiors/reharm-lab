import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import type { ReadClient } from "../src/readChart";
import { callCostUsd, onVolume, ReadQuota, RESERVE_USD } from "../src/readQuota";

const DAY = 24 * 60 * 60 * 1000;
const at = (iso: string) => () => Date.parse(iso);

describe("ReadQuota", () => {
  it("lets a visitor send a set number of pages a day, then again the next day", () => {
    let now = Date.parse("2026-12-14T10:00:00Z");
    const q = new ReadQuota({ perVisitorPerDay: 2, monthlyUsd: 5, now: () => now });
    expect(q.take("a")).toBeNull();
    expect(q.take("a")).toBeNull();
    expect(q.take("a")).toMatchObject({ reason: "visitor" });
    expect(q.take("b")).toBeNull(); // another visitor has their own count
    now += DAY;
    expect(q.take("a")).toBeNull();
  });

  it("stops everyone once the month's estimated spend reaches the budget, and starts again next month", () => {
    let now = Date.parse("2026-12-31T23:00:00Z");
    const q = new ReadQuota({ perVisitorPerDay: 100, monthlyUsd: 1, now: () => now });
    expect(q.take("a")).toBeNull();
    q.spent(1);
    q.done("a", true);
    expect(q.take("b")).toMatchObject({ reason: "monthly" });
    now = Date.parse("2027-01-01T00:30:00Z");
    expect(q.take("b")).toBeNull();
  });

  it("sets aside a worst-case cost for every page being read, so simultaneous pages can't overshoot", () => {
    const q = new ReadQuota({ perVisitorPerDay: 100, monthlyUsd: 3 * RESERVE_USD });
    expect([q.take("a"), q.take("b"), q.take("c")]).toEqual([null, null, null]);
    expect(q.take("d")).toMatchObject({ reason: "monthly" });
    q.done("a", true); // finished (and cheaper than its reserve): room again
    expect(q.take("d")).toBeNull();
  });

  it("gives the page back when no model call ran", () => {
    const q = new ReadQuota({ perVisitorPerDay: 1, monthlyUsd: 5 });
    expect(q.take("a")).toBeNull();
    q.done("a", false);
    expect(q.take("a")).toBeNull();
    q.done("a", true);
    expect(q.take("a")).toMatchObject({ reason: "visitor" });
  });

  it("keeps the month's spend across a restart, but not into the next month", () => {
    const usageFile = path.join(mkdtempSync(path.join(tmpdir(), "reharm-quota-")), "sub", "usage.json");
    new ReadQuota({ perVisitorPerDay: 100, monthlyUsd: 1, usageFile, now: at("2026-12-14T00:00:00Z") }).spent(1);
    expect(JSON.parse(readFileSync(usageFile, "utf8"))).toEqual({ month: "2026-12", usd: 1 });
    expect(new ReadQuota({ perVisitorPerDay: 100, monthlyUsd: 1, usageFile, now: at("2026-12-20T00:00:00Z") }).take("a")).toMatchObject({ reason: "monthly" });
    expect(new ReadQuota({ perVisitorPerDay: 100, monthlyUsd: 1, usageFile, now: at("2027-01-02T00:00:00Z") }).take("a")).toBeNull();
  });

  it("writes the spend file at start and says whether it could", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "reharm-quota-"));
    const usageFile = path.join(dir, "data", "usage.json");
    const q = new ReadQuota({ perVisitorPerDay: 100, monthlyUsd: 5, usageFile, now: at("2026-12-14T00:00:00Z") });
    expect(q.usage).toBe("saved");
    expect(JSON.parse(readFileSync(usageFile, "utf8"))).toEqual({ month: "2026-12", usd: 0 });
    // a path under a file can't be created: the cap would reset on restart, and the status says so
    const blocked = new ReadQuota({ perVisitorPerDay: 100, monthlyUsd: 5, usageFile: path.join(usageFile, "x.json") });
    expect(blocked.usage).toBe("not saved");
    expect(new ReadQuota({ perVisitorPerDay: 100, monthlyUsd: 5 }).usage).toBe("memory");
  });

  it("tells a volume from the container's own disk", () => {
    // /proc/self/mountinfo lines: the 5th field is the mount point
    const line = (point: string) => `1 2 0:1 / ${point} rw - overlay overlay rw`;
    const container = [line("/"), line("/proc"), line("/dev")].join("\n");
    expect(onVolume("/data/read-usage.json", container)).toBe(false);
    expect(onVolume("/data/read-usage.json", `${container}\n${line("/data")}`)).toBe(true);
    expect(onVolume("/data/sub/read-usage.json", `${container}\n${line("/data")}`)).toBe(true);
    expect(onVolume("/database/read-usage.json", `${container}\n${line("/data")}`)).toBe(false);
    expect(onVolume("/data/x.json", "")).toBeNull();
  });

  it("prices calls by model, and an unknown one high", () => {
    expect(callCostUsd("claude-haiku-5-5", { input_tokens: 1_000_000, output_tokens: 1_000_000 })).toBeCloseTo(0.6);
    expect(callCostUsd("claude-sonnet-5-5", { input_tokens: 3000, output_tokens: 3000 })).toBeCloseTo(0.036);
    expect(callCostUsd("some-fallback", { input_tokens: 1_000_000, output_tokens: 0 })).toBeGreaterThan(2);
  });
});

// a 1200 px wide PNG header is enough for the reader to accept the page
const page = () => {
  const b = new Uint8Array(32);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  new DataView(b.buffer).setUint32(16, 1200);
  return b;
};
const client: ReadClient = {
  beta: {
    messages: {
      parse: async (p: any) => ({
        stop_reason: "end_turn",
        model: p.model,
        usage: { input_tokens: 2000, output_tokens: 3000 },
        parsed_output: { title: "", keyTonic: "C", minor: false, meter: "4/4", unsure: [], notes: [], bars: [{ chords: "C", repeatStart: false, repeatEnd: false, ending: 0 }] },
      }),
    },
  },
};
const post = (headers: Record<string, string> = {}) => ({ method: "POST", body: page(), headers: { "x-forwarded-for": "203.0.113.7", ...headers } });

describe("POST /api/read-chart limits", () => {
  it("is off in demo mode unless the reader is public", async () => {
    const { app } = await createApp({ demo: true, reader: { deps: { client } } });
    expect((await app.request("/api/read-chart", post())).status).toBe(403);
  });

  it("serves the listed origin from a public demo, with CORS, and refuses a visitor past the daily limit", async () => {
    const origin = "https://itailiors.github.io";
    const { app } = await createApp({ demo: true, reader: { public: true, origins: [origin], quota: { perVisitorPerDay: 1, monthlyUsd: 5 }, deps: { client } } });

    const preflight = await app.request("/api/read-chart", { method: "OPTIONS", headers: { origin, "access-control-request-method": "POST" } });
    expect(preflight.headers.get("access-control-allow-origin")).toBe(origin);

    const first = await app.request("/api/read-chart", post({ origin }));
    expect(first.status).toBe(200);
    expect(first.headers.get("access-control-allow-origin")).toBe(origin);
    expect(((await first.json()) as { bars: string[] }).bars).toEqual(["C"]);

    const second = await app.request("/api/read-chart", post({ origin }));
    expect(second.status).toBe(429);
    expect(await second.json()).toMatchObject({ code: "visitor" });
    // another address still gets its page
    expect((await app.request("/api/read-chart", post({ "x-forwarded-for": "198.51.100.2" }))).status).toBe(200);
  });

  it("gives another origin no CORS header, and the rest of a public demo stays read-only", async () => {
    const { app } = await createApp({ demo: true, reader: { public: true, origins: ["https://itailiors.github.io"], deps: { client } } });
    const res = await app.request("/api/read-chart", post({ origin: "https://evil.example" }));
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
    expect((await app.request("/api/import/ireal", { method: "POST", body: "{}" })).status).toBe(403);
  });

  it("refuses a page over the size limit before reading it", async () => {
    const { app } = await createApp({ demo: true, reader: { public: true, deps: { client } } });
    const res = await app.request("/api/read-chart", { method: "POST", body: new Uint8Array(11 * 1024 * 1024) });
    expect(res.status).toBe(413);
  });

  it("doesn't count a file it can't read against the visitor", async () => {
    const { app } = await createApp({ demo: true, reader: { public: true, quota: { perVisitorPerDay: 1, monthlyUsd: 5 }, deps: { client } } });
    expect((await app.request("/api/read-chart", { method: "POST", body: "not a page", headers: { "x-forwarded-for": "192.0.2.1" } })).status).toBe(415);
    expect((await app.request("/api/read-chart", post({ "x-forwarded-for": "192.0.2.1" }))).status).toBe(200);
  });

  it("stops at the monthly budget, counting what each call cost", async () => {
    // one call is 2000 in / 3000 out on Haiku: $0.0017; each page in flight holds RESERVE_USD
    const { app } = await createApp({ demo: true, reader: { public: true, quota: { perVisitorPerDay: 100, monthlyUsd: RESERVE_USD + 0.003 }, deps: { client } } });
    expect((await app.request("/api/read-chart", post())).status).toBe(200);
    expect((await app.request("/api/read-chart", post())).status).toBe(200);
    const third = await app.request("/api/read-chart", post());
    expect(third.status).toBe(429);
    expect(await third.json()).toMatchObject({ code: "monthly" });
  });
});
