import { describe, expect, it } from "vitest";
import { ladderBpm, nailed, slower, startLadder } from "./tempoLadder";

describe("tempo ladder", () => {
  it("starts at 60% and climbs in even steps to the tune's tempo", () => {
    expect(startLadder(200).steps).toEqual([120, 140, 160, 180, 200]);
    expect(ladderBpm(startLadder(200))).toBe(120);
  });

  it("never drops below 40 bpm and keeps rungs distinct", () => {
    const l = startLadder(50);
    expect(l.steps[0]).toBe(40);
    expect(new Set(l.steps).size).toBe(l.steps.length);
    expect(l.steps[l.steps.length - 1]).toBe(50);
  });

  it("nailing climbs, a miss steps down, and nailing the top rung finishes", () => {
    let l = startLadder(100);
    l = nailed(nailed(l));
    expect(ladderBpm(l)).toBe(80);
    l = slower(l);
    expect(ladderBpm(l)).toBe(70);
    l = slower(slower(slower(l)));
    expect(l.rung).toBe(0);
    for (let i = 0; i < 4; i++) l = nailed(l);
    expect(ladderBpm(l)).toBe(100);
    expect(l.done).toBe(false);
    expect(nailed(l).done).toBe(true);
  });
});
