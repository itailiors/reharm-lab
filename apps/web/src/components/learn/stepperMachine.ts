import type { LessonStep } from "@reharm/theory-core";
import { answerName, listOf, wrongLine } from "./stepperMarks";

/*
 * The lesson stepper's state, as a reducer: which step is open, how far the player has been, which
 * asks are answered or shown, whether "Show me" is pulsing, the status line a screen reader hears,
 * and the last wrong key. Pure: focus, scrolling and sound stay in LessonStepper.tsx, which reads
 * this state. An action that changes nothing returns the same state, so nothing re-renders.
 */

/** How an ask step's answer came out: tapped ("answered") or given up on ("shown"). */
export type Reveal = "answered" | "shown";

export interface StepperState {
  at: number;
  /** The furthest step reached: its dots stay filled when you go back. */
  furthest: number;
  revealed: Readonly<Record<number, Reveal>>;
  /** "Show me" was pointed out (a key pressed with the ask open): the next such key reveals. */
  pulsed: boolean;
  /** The live status line: "✓ C and E", "The answer: …", or a wrong key's "Not F, the 7th…". */
  status: string;
  /** The last wrong key (a pitch class), for the red-pen line. Cleared by a right key or a new step. */
  lastWrong: number | null;
}

export type StepperEvent =
  | { type: "go"; to: number; last: number }
  | { type: "reveal"; how: Reveal; step: LessonStep }
  | { type: "wrong"; pc: number; step: LessonStep }
  | { type: "hit" }
  | { type: "pulse" };

export const initialStepper: StepperState = { at: 0, furthest: 0, revealed: {}, pulsed: false, status: "", lastWrong: null };

/** Whether going from step `at` to step `to` moves: in range and not the step already open. */
export const canGo = (at: number, to: number, last: number) => to >= 0 && to <= last && to !== at;

export function stepperReducer(s: StepperState, e: StepperEvent): StepperState {
  switch (e.type) {
    case "go":
      if (!canGo(s.at, e.to, e.last)) return s;
      return { ...s, at: e.to, furthest: Math.max(s.furthest, e.to), pulsed: false, status: "", lastWrong: null };
    case "reveal": {
      // the first reveal of a step sticks; a wrong key's "Not G" is over once the answer is out
      const revealed = s.revealed[s.at] ? s.revealed : { ...s.revealed, [s.at]: e.how };
      const answer = e.step.ask && listOf(e.step.ask.answer.map(answerName));
      const status = answer ? (e.how === "answered" ? `✓ ${answer}` : `The answer: ${answer}`) : s.status;
      return { ...s, revealed, pulsed: false, status };
    }
    case "wrong":
      return { ...s, lastWrong: e.pc, status: wrongLine(e.step, e.pc) };
    case "hit":
      return s.lastWrong === null ? s : { ...s, lastWrong: null };
    case "pulse":
      return s.pulsed ? s : { ...s, pulsed: true };
  }
}
