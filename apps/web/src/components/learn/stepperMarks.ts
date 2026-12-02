import { chroma, mod, prettyNote, readable, type LessonStep } from "@reharm/theory-core";
import type { PenMark } from "../practice/PenKeyboard";
import { placeHighlights } from "./lessonAudio";
import { inRange } from "./stepperKeys";
import { notLine } from "./useTapAnswer";

/** "C", "C and E", "C, E and G". */
export const listOf = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
/** An answer key as the lesson text prints it: answers stay engine-spelled for matching, but B♭♭ reads A. */
export const answerName = (n: string) => prettyNote(readable(n));

/**
 * A wrong key, with a reason when the step itself names that note: "Not F, the 7th: close, not this
 * one." A plausible miss (a real chord tone, just not the asked one) then reads as close, not as the
 * app being wrong (P6 beginner review). Otherwise plain "Not F". Pure.
 */
export function wrongLine(step: LessonStep, pc: number): string {
  const placed = placeHighlights(step.highlight);
  const i = placed.findIndex((m) => mod(m, 12) === pc);
  // a two-line label is chord over role ("ii\n7th"): "the ii 7th"
  const lines = i >= 0 ? step.highlight[i].label.split("\n") : [""];
  const label = lines[lines.length - 1];
  // only a chord role ("7th", "♭9", "root") says why; a note name or "new"/"home" would just repeat the key
  const role = /^(?:[♭♯]?\d+(?:st|nd|rd|th)?|root)$/.test(label);
  return role ? `${notLine(pc)}, the ${lines.length > 1 ? `${lines[0]} ` : ""}${label}: close, not this one.` : notLine(pc);
}

/** The marks a step puts on the keyboard. Pure. */
export function keyMarks(step: LessonStep, low: number, high: number, askOpen: boolean, hits: number[], wrong: number | null) {
  const placed = placeHighlights(step.highlight);
  const labelOf = new Map<number, string>(step.highlight.map((h, i) => [mod(placed[i], 12), h.label]));
  const fit = (m: number) => inRange(mod(m, 12), low, high);
  let lit: PenMark[];
  if (!askOpen) {
    lit = placed.flatMap((m, i) => {
      const at = m >= low && m <= high ? m : fit(m);
      return at === null ? [] : [{ midi: at, label: step.highlight[i].label }];
    });
  } else {
    const answer = step.ask!.answer;
    lit = hits.flatMap((pc) => {
      const at = placed.find((m) => mod(m, 12) === pc) ?? inRange(pc, low, high);
      if (at === null || at === undefined) return [];
      const spelled = answer.find((n) => chroma(n) === pc);
      return [{ midi: at, label: labelOf.get(pc) ?? (spelled ? answerName(spelled) : "") }];
    });
    // the chord the prompt starts from stays on the keys (P6 beginner nice 9); a found answer key keeps its own mark
    const context = step.ask!.context ?? [];
    const placedContext = placeHighlights(context);
    for (const [i, m] of placedContext.entries()) {
      const at = m >= low && m <= high ? m : fit(m);
      if (at !== null && !lit.some((l) => l.midi % 12 === at % 12)) lit.push({ midi: at, label: context[i].label });
    }
  }
  const ghost = askOpen && wrong !== null ? inRange(wrong, low, high) : null;
  return { lit, ghost };
}
