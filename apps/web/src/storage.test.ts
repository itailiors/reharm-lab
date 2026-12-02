import { afterEach, describe, expect, it, vi } from "vitest";
import { throwingStorage, memoryStorage } from "./learn/testStorage";
import { readItem, readJson, readObject, writeItem, writeJson } from "./storage";

afterEach(() => vi.unstubAllGlobals());

describe("storage that never throws", () => {
  it("reads back what it wrote; null forgets", () => {
    vi.stubGlobal("localStorage", memoryStorage());
    writeItem("k", "v");
    expect(readItem("k")).toBe("v");
    writeItem("k", null);
    expect(readItem("k")).toBeNull();
    writeJson("j", { a: 1 });
    expect(readJson("j")).toEqual({ a: 1 });
    expect(readObject("j")).toEqual({ a: 1 });
  });

  it("junk JSON and non-objects read as null / {}", () => {
    vi.stubGlobal("localStorage", memoryStorage());
    writeItem("j", "{not json");
    expect(readJson("j")).toBeNull();
    expect(readObject("j")).toEqual({});
    writeJson("n", 5);
    expect(readObject("n")).toEqual({});
    writeJson("a", [1]);
    expect(readObject("a")).toEqual({});
  });

  it("blocked storage: reads are null, writes are dropped, nothing throws", () => {
    vi.stubGlobal("localStorage", throwingStorage());
    expect(() => writeItem("k", "v")).not.toThrow();
    expect(() => writeItem("k", null)).not.toThrow();
    expect(readItem("k")).toBeNull();
    expect(readJson("k")).toBeNull();
    expect(readObject("k")).toEqual({});
  });
});
