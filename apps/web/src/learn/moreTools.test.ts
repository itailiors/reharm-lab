import { describe, expect, it } from "vitest";
import { initialStage } from "./moreTools";

describe("More tools stage on page load", () => {
  it("a first visit starts at new: Study and Coach lead, the rest waits under More tools", () => {
    expect(initialStage(null, false)).toBe("new");
  });
  it("a returning player (any earlier Reharm Lab setting) starts at seen: no dot, the heatmap panel in place", () => {
    expect(initialStage(null, true)).toBe("seen");
  });
  it("a stored stage wins, and an unknown value falls back like a missing one", () => {
    expect(initialStage("heard", true)).toBe("heard");
    expect(initialStage("bogus", false)).toBe("new");
  });
});
