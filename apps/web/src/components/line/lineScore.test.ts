import { describe, expect, it } from "vitest";
import { chroma, hiddenLine, referenceTune, sortedHarmony, threadLine, type ChordEvent, type Quality } from "@reharm/theory-core";
import { LINE_VEL, lineScore, SHELL_VEL, shellMidis } from "./lineScore";

/* "Hear the line" (DESIGN.md §6 pass 1) and the voice dropped (pass 2), as player.playScore events. */
const chord = (id: string, bar: number, root: string, quality: Quality): ChordEvent => ({
  id,
  at: { bar, beat: 1 },
  beats: 4,
  root,
  quality,
  extensions: [],
  alterations: [],
});
const twoFive = [chord("a", 1, "D", "m7"), chord("b", 2, "G", "7"), chord("c", 3, "C", "maj7")];

describe("lineScore", () => {
  const stops = threadLine(twoFive); // F (held through G7), E
  const { events, steps } = lineScore(stops, twoFive, 120, 4);

  it("marks a step on every chord, in time (120 bpm: 2 s a bar)", () => {
    expect(steps).toEqual([0, 2, 4]);
  });

  it("brings the line forward: its notes play louder than the shell", () => {
    const line = events.filter((e) => e.vel === LINE_VEL);
    expect(line.map((e) => e.midis[0] % 12)).toEqual([chroma("F"), chroma("E")]);
    expect(LINE_VEL).toBeGreaterThan(SHELL_VEL);
  });

  it("does not strike a held note again: F rings through G7", () => {
    const f = events.find((e) => e.vel === LINE_VEL && e.at === 0)!;
    expect(f.seconds).toBe(4);
  });

  it("drops the voice: without the line, the line's notes are nowhere in the score", () => {
    const dropped = lineScore(stops, twoFive, 120, 4, false).events;
    expect(dropped.every((e) => e.vel === SHELL_VEL)).toBe(true);
    for (const e of dropped) {
      const s = stops.find((x) => x.at.bar * 2 - 2 === e.at)!;
      expect(e.midis).not.toContain(s.midi);
    }
  });

  it("the shell: the root in the bass, the other guide tone under the line", () => {
    stops.forEach((s, i) => {
      const [bass, other] = shellMidis(s, twoFive[i]);
      expect(bass % 12).toBe(chroma(twoFive[i].root));
      expect(bass).toBeLessThan(48);
      expect(other).toBeDefined();
      expect(other % 12).not.toBe(s.midi % 12);
      expect(other - bass).toBeGreaterThanOrEqual(7);
    });
  });

  it("plays a whole chorus of Co-op Blues with times that never go backwards", () => {
    const original = sortedHarmony(referenceTune);
    const l = hiddenLine(original, original);
    const s = lineScore(l.stops, original, referenceTune.tempo, referenceTune.meter[0]);
    for (let i = 1; i < s.steps.length; i++) expect(s.steps[i]).toBeGreaterThanOrEqual(s.steps[i - 1]);
    expect(s.events.every((e) => e.seconds > 0)).toBe(true);
  });
});
