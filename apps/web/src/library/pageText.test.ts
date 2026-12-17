import { readTypedChanges } from "@reharm/theory-core";
import { describe, expect, it } from "vitest";
import { pageText, whereBars } from "./pageText";

describe("pageText: a page's reading, as Type the changes reads it", () => {
  it("writes four bars a line, and the box reads back every bar", () => {
    const bars = ["Cm7 F7", "Bbmaj7", "Ebmaj7", "Am7b5 D7(b9)", "Gm6", "", "Gm7 C7", "Fmaj7"];
    const text = pageText({ bars, meter: "4/4" });
    expect(text).toBe("Cm7 F7 | Bbmaj7 | Ebmaj7 | Am7b5 D7(b9) |\nGm6 | / | Gm7 C7 | Fmaj7 |");
    expect(readTypedChanges(text)).toMatchObject({ bars: 8, meter: [4, 4], key: { tonic: "F", mode: "major" } });
  });

  it("keeps a bar where the chord rings on, even at the start of a line", () => {
    const text = pageText({ bars: ["C", "C7", "F", "Fm", "", "G7", "C", ""], meter: "4/4" });
    expect(readTypedChanges(text).bars).toBe(8);
  });

  it("puts the meter first when it isn't 4/4, and leaves one the box can't take out", () => {
    expect(readTypedChanges(pageText({ bars: ["Dm7", "G7", "Cmaj7"], meter: "3/4" })).meter).toEqual([3, 4]);
    expect(pageText({ bars: ["Dm7"], meter: "12/8" })).toBe("Dm7 |");
  });

  it("names bars by line too", () => {
    expect(whereBars([3])).toBe("bar 3 (line 1)");
    expect(whereBars([5, 12])).toBe("bars 5 (line 2) and 12 (line 3)");
  });
});
