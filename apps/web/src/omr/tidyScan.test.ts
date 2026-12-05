import { melodyFromMusicXml, referenceTune } from "@reharm/theory-core";
import { describe, expect, it } from "vitest";
import { tidyScan } from "./tidyScan";

// the shape the reader writes: pretty-printed, one <voice>, divisions = 2
const note = (step: string, oct: number, dur: number) => `<note><pitch><step>${step}</step><octave>${oct}</octave></pitch><duration>${dur}</duration><voice>1</voice></note>`;
const rest = (dur: number) => `<note><rest/><duration>${dur}</duration><voice>1</voice></note>`;
const ATTRS = `<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>`;
const doc = (measures: string[]) => `<?xml version="1.0"?>\n<score-partwise version="3.1"><part-list><score-part id="P1"/></part-list><part id="P1">\n${measures.join("\n")}\n</part></score-partwise>`;
const m = (n: number, body: string, attrs = "") => `<measure number="${n}">${attrs}${body}</measure>`;
const full = (n: number) => m(n, note("C", 5, 4) + note("D", 5, 4));

describe("tidyScan", () => {
  it("drops a clef-only first measure, keeps its header, and counts bars from the first full one", () => {
    const t = tidyScan(doc([m(1, "", ATTRS), full(2), full(3)]), 4);
    expect(t.emptied).toBe(1);
    expect(t.bars.map((b) => b.bar)).toEqual([1, 2]);
    expect(t.xml).toContain("<divisions>2</divisions>");
    expect(t.flagged).toEqual([]);
  });

  it("marks a short first measure as the pickup, which is not bar 1", () => {
    const t = tidyScan(doc([m(1, rest(2) + note("G", 4, 2), ATTRS), full(2), full(3)]), 4);
    expect(t.pickup).toBe(2);
    expect(t.xml).toContain('<measure number="0" implicit="yes">');
    expect(t.bars).toHaveLength(2);
    expect(t.flagged).toEqual([]);
  });

  it("takes a first measure as the pickup when the chart has one bar fewer, even if it is written as a whole bar", () => {
    const wholeBar = m(1, rest(6) + note("G", 4, 2), ATTRS);
    const t = tidyScan(doc([wholeBar, full(2), full(3)]), 4, 2);
    expect(t.pickup).toBe(4);
    expect(t.bars.map((b) => b.bar)).toEqual([1, 2]);
    expect(tidyScan(doc([wholeBar, full(2), full(3)]), 4, 3).pickup).toBe(0); // 3 bars for 3: no pickup to find
  });

  it("flags a bar that is too short or too long (a missed note, a tie merged across the barline)", () => {
    const t = tidyScan(doc([m(1, note("C", 5, 4) + note("D", 5, 4), ATTRS), m(2, note("C", 5, 4) + note("D", 5, 2)), m(3, note("C", 5, 12)), full(4)]), 4);
    expect(t.flagged).toEqual([
      { bar: 2, beats: 3 },
      { bar: 3, beats: 6 },
    ]);
  });

  it("counts only the first voice, and not chord notes twice", () => {
    const two = m(1, note("C", 5, 8) + `<note><chord/><pitch><step>E</step><octave>5</octave></pitch><duration>8</duration><voice>1</voice></note>` + note("A", 3, 8).replace("<voice>1", "<voice>2"), ATTRS);
    expect(tidyScan(doc([two, full(2)]), 4).flagged).toEqual([]);
  });

  it("gives the chart's reader bars it can place: pickup left out, bars numbered from the downbeat", () => {
    const tune = referenceTune;
    const t = tidyScan(doc([m(1, "", ATTRS), m(2, rest(2) + note("G", 4, 2)), full(3), full(4)]), tune.meter[0]);
    const r = melodyFromMusicXml(t.xml, tune, { transpose: 0 });
    expect(r.notes[0].at).toEqual({ bar: 1, beat: 1 });
    expect(r.notes[0].pitch).toBe("C5");
  });

  it("leaves a document with no measures alone", () => {
    const t = tidyScan("<score-partwise/>", 4);
    expect(t.bars).toEqual([]);
    expect(t.xml).toBe("<score-partwise/>");
  });
});
