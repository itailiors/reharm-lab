import type { LessonStep } from "@reharm/theory-core";
import { describe, expect, it } from "vitest";
import { canGo, initialStepper, stepperReducer as r, type StepperState } from "./stepperMachine";
import { keyMarks, listOf, wrongLine } from "./stepperMarks";

const plain: LessonStep = { text: "C7: C E G B♭.", highlight: [{ note: "C", label: "root" }, { note: "E", label: "3rd" }] };
const ask: LessonStep = {
  text: "The guide tones are E and B♭.",
  highlight: [{ note: "E", label: "3rd" }, { note: "Bb", label: "♭7th" }],
  ask: { kind: "tapNotes", prompt: "Tap the guide tones of C7.", answer: ["E", "Bb"], context: [{ note: "C", label: "C7" }] },
};
const LAST = 3;
const go = (s: StepperState, to: number) => r(s, { type: "go", to, last: LAST });

describe("the stepper's steps", () => {
  it("Next and Back move, remember the furthest step, and clear the step's status and wrong key", () => {
    let s = go(initialStepper, 2);
    s = r(s, { type: "wrong", pc: 5, step: ask });
    expect(s.status).not.toBe("");
    s = go(s, 1);
    expect(s).toMatchObject({ at: 1, furthest: 2, status: "", lastWrong: null, pulsed: false });
  });

  it("a move nowhere (out of range, or the step already open) returns the same state", () => {
    const s = go(initialStepper, 1);
    expect(go(s, 1)).toBe(s);
    expect(go(s, -1)).toBe(s);
    expect(go(s, LAST + 1)).toBe(s);
    expect([canGo(1, 2, LAST), canGo(1, 1, LAST), canGo(0, -1, LAST)]).toEqual([true, false, false]);
  });
});

describe("asks", () => {
  it("answering says the answer with a tick; showing says it plainly; the first reveal sticks", () => {
    const answered = r(initialStepper, { type: "reveal", how: "answered", step: ask });
    expect(answered.revealed).toEqual({ 0: "answered" });
    expect(answered.status).toBe("✓ E and B♭");
    const again = r(answered, { type: "reveal", how: "shown", step: ask });
    expect(again.revealed).toBe(answered.revealed);
    expect(r(initialStepper, { type: "reveal", how: "shown", step: ask }).status).toBe("The answer: E and B♭");
  });

  it("revealing ends the Show me pulse", () => {
    const pulsing = r(initialStepper, { type: "pulse" });
    expect(pulsing.pulsed).toBe(true);
    expect(r(pulsing, { type: "pulse" })).toBe(pulsing);
    expect(r(pulsing, { type: "reveal", how: "shown", step: ask }).pulsed).toBe(false);
  });

  it("a wrong key is named with its role when the step names it; a right key clears it", () => {
    const wrong = r(initialStepper, { type: "wrong", pc: 0, step: plain });
    expect(wrong.lastWrong).toBe(0);
    expect(wrong.status).toBe(wrongLine(plain, 0));
    expect(wrong.status).toMatch(/the root: close, not this one/);
    expect(r(wrong, { type: "hit" }).lastWrong).toBeNull();
    expect(r(initialStepper, { type: "hit" })).toBe(initialStepper);
  });
});

describe("key marks", () => {
  it("a plain step lights its highlights with their labels", () => {
    const { lit, ghost } = keyMarks(plain, 48, 72, false, [], null);
    expect(lit.map((l) => l.label)).toEqual(["root", "3rd"]);
    expect(ghost).toBeNull();
  });

  it("an open ask shows only the keys found so far, the context chord, and a ghost for a wrong key", () => {
    const { lit, ghost } = keyMarks(ask, 48, 72, true, [4], 5);
    expect(lit.map((l) => l.label).sort()).toEqual(["3rd", "C7"]);
    expect(ghost !== null && ghost % 12).toBe(5);
  });

  it("lists read like a sentence", () => {
    expect([listOf(["C"]), listOf(["C", "E"]), listOf(["C", "E", "G"])]).toEqual(["C", "C and E", "C, E and G"]);
  });
});
