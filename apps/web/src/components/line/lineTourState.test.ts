import { describe, expect, it } from "vitest";
import { TOUR_STEPS } from "./lineCopy";
import { readPrefs, writePref, type PrefStore } from "./linePrefs";
import { hintVisible, isLastStep, tourNext, tourOnLoad, tourOpen, tourSkip } from "./lineTourState";

const N = TOUR_STEPS.length;

function memoryStore() {
  const m = new Map<string, string>();
  const store: PrefStore = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
  return { m, get: () => store };
}

describe("the walkthrough's step model", () => {
  it("never opens by itself, done or not", () => {
    expect(tourOnLoad(false).open).toBe(false);
    expect(tourOnLoad(true).open).toBe(false);
  });

  it("opens at step 1 from the link, and walks the steps in order", () => {
    let s = tourOpen(tourOnLoad(false));
    const seen: number[] = [];
    while (s.open) {
      seen.push(s.step);
      expect(isLastStep(s, N)).toBe(s.step === N - 1);
      s = tourNext(s, N);
    }
    expect(seen).toEqual(Array.from({ length: N }, (_, i) => i));
    expect(s).toEqual({ open: false, step: 0, done: true });
  });

  it("Skip ends it on every step, and marks it done", () => {
    for (let k = 0; k < N; k++) {
      let s = tourOpen(tourOnLoad(false));
      for (let i = 0; i < k; i++) s = tourNext(s, N);
      expect(s.step).toBe(k);
      expect(tourSkip(s)).toEqual({ open: false, step: 0, done: true });
    }
  });

  it("Next and Skip do nothing while it is closed", () => {
    const closed = tourOnLoad(false);
    expect(tourNext(closed, N)).toBe(closed);
    expect(tourSkip(closed)).toBe(closed);
  });

  it("can be reopened from the link after it was done (the viewer asked)", () => {
    const again = tourOpen(tourOnLoad(true));
    expect(again).toEqual({ open: true, step: 0, done: true });
  });
});

describe("remembered: done flag and the one-time hint", () => {
  it("the done flag persists, and a reload still starts closed", () => {
    const st = memoryStore();
    let s = tourOpen(tourOnLoad(readPrefs(st.get).tourDone));
    s = tourSkip(s);
    if (s.done) writePref("tourDone", true, st.get);
    const reload = tourOnLoad(readPrefs(st.get).tourDone);
    expect(reload.done).toBe(true);
    expect(reload.open).toBe(false);
  });

  it("the hint shows at most once: never after it was seen, never after the tour", () => {
    const st = memoryStore();
    expect(hintVisible(readPrefs(st.get))).toBe(true);
    writePref("hintSeen", true, st.get);
    expect(hintVisible(readPrefs(st.get))).toBe(false);
    expect(hintVisible({ tourDone: true, hintSeen: false })).toBe(false);
  });
});
