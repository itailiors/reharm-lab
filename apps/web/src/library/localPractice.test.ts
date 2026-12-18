import { afterEach, describe, expect, it, vi } from "vitest";
import { openDb } from "./localPractice";

/** An IDBFactory whose open() hands back a request that never answers (WebKit's hanging open). */
function silentFactory() {
  const req = {} as IDBOpenDBRequest;
  return { req, factory: { open: () => req } as unknown as IDBFactory };
}

describe("openDb", () => {
  afterEach(() => vi.useRealTimers());

  it("gives up when IndexedDB never answers, so the passport isn't left loading forever", async () => {
    vi.useFakeTimers();
    const { factory } = silentFactory();
    const opened = openDb(factory, 2500);
    const caught = opened.catch((e: Error) => e.message);
    await vi.advanceTimersByTimeAsync(2500);
    expect(await caught).toMatch(/didn't open within 2500 ms/);
  });

  it("closes a connection that arrives after it gave up", async () => {
    vi.useFakeTimers();
    const { req, factory } = silentFactory();
    const caught = openDb(factory, 100).catch(() => "gave up");
    await vi.advanceTimersByTimeAsync(100);
    expect(await caught).toBe("gave up");
    const close = vi.fn();
    Object.defineProperty(req, "result", { value: { close } });
    req.onsuccess!(new Event("success"));
    expect(close).toHaveBeenCalled();
  });
});
