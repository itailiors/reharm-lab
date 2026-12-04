import { describe, expect, it } from "vitest";
import { formBars, iGotRhythm, melodyFromMusicXml, type NoteEvent, type Tune } from "../src";
import { parseXml } from "../src/musicXml";

// ── a tiny MusicXML writer: divisions = 2 per quarter, so an eighth is 1 ──
type N = string | [pitch: string, dur: number, extra?: string];
const noteXml = (n: N) => {
  const [pitch, dur, extra = ""] = typeof n === "string" ? [n, 2] : n;
  if (pitch === "r") return `<note><rest/><duration>${dur}</duration></note>`;
  const m = /^([A-G])(#|b)?(\d)$/.exec(pitch)!;
  const alter = m[2] === "#" ? "<alter>1</alter>" : m[2] === "b" ? "<alter>-1</alter>" : "";
  return `<note>${extra.includes("chord") ? "<chord/>" : ""}<pitch><step>${m[1]}</step>${alter}<octave>${m[3]}</octave></pitch><duration>${dur}</duration>${extra.replace("chord", "")}</note>`;
};
const measure = (number: number | string, notes: N[], opts: { attrs?: string; left?: string; right?: string; implicit?: boolean } = {}) =>
  `<measure number="${number}"${opts.implicit ? ' implicit="yes"' : ""}>${opts.attrs ? `<attributes>${opts.attrs}</attributes>` : ""}${opts.left ? `<barline location="left">${opts.left}</barline>` : ""}${notes.map(noteXml).join("")}${opts.right ? `<barline location="right">${opts.right}</barline>` : ""}</measure>`;
const attrs = (fifths: number, extra = "") => `<divisions>2</divisions><key><fifths>${fifths}</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time>${extra}`;
const score = (parts: { id: string; name: string; measures: string[] }[]) =>
  `<?xml version="1.0"?><!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd"><score-partwise version="4.0"><work><work-title>Test &amp; Tune</work-title></work><part-list>${parts.map((p) => `<score-part id="${p.id}"><part-name>${p.name}</part-name></score-part>`).join("")}</part-list>${parts.map((p) => `<part id="${p.id}">${p.measures.join("")}</part>`).join("")}</score-partwise>`;

/** A chart of `bars` bars of 4/4 in the key of Bb, built from a bundled tune so the form is real. */
const chart = (bars: number, key = "Bb"): Tune => {
  const sections = [{ id: "A", label: "A", startBar: 1, bars }];
  return { ...iGotRhythm, key: { tonic: key, mode: "major" }, sections, formOrder: ["A"], harmony: [{ ...iGotRhythm.harmony[0], at: { bar: bars, beat: 1 }, beats: 4 }] };
};
const flat = (notes: NoteEvent[]) => notes.map((n) => `${n.at.bar}.${n.at.beat}:${n.beats}:${n.pitch}`);

describe("parseXml", () => {
  it("reads nested tags, attributes, entities, CDATA and comments", () => {
    const x = parseXml(`<?xml version="1.0"?><!-- c --><a x="1" y='2'><b>R&amp;B &#65;</b><c/><d><![CDATA[1 < 2]]></d></a>`);
    expect(x.name).toBe("a");
    expect(x.attrs).toEqual({ x: "1", y: "2" });
    expect(x.kids.map((k) => k.name)).toEqual(["b", "c", "d"]);
    expect(x.kids[0].text).toBe("R&B A");
    expect(x.kids[2].text).toBe("1 < 2");
  });
});

describe("melodyFromMusicXml", () => {
  const tune = chart(2);

  it("reads pitches with their spelling, bars and beats", () => {
    const xml = score([{ id: "P1", name: "Melody", measures: [measure(1, ["B3", ["Eb4", 4], "F#4", "r"], { attrs: attrs(-2) }), measure(2, [["C4", 8]])] }]);
    const r = melodyFromMusicXml(xml, tune);
    expect(r.title).toBe("Test & Tune");
    expect(r.fileKey).toEqual({ tonic: "Bb", mode: "major" });
    expect(r.warnings).toEqual([]);
    expect(flat(r.notes)).toEqual(["1.1:1:B3", "1.2:2:Eb4", "1.4:1:F#4", "2.1:4:C4"]);
  });

  it("joins ties across the barline", () => {
    const xml = score([
      { id: "P1", name: "Melody", measures: [measure(1, ["r", "r", ["G4", 4, '<tie type="start"/>']], { attrs: attrs(-2) }), measure(2, [["G4", 4, '<tie type="stop"/>'], ["r", 4]])] },
    ]);
    expect(flat(melodyFromMusicXml(xml, tune).notes)).toEqual(["1.3:4:G4"]);
  });

  it("keeps the top note of a chord and of two voices", () => {
    const voices = `<note><pitch><step>E</step><octave>4</octave></pitch><duration>8</duration></note><backup><duration>8</duration></backup><note><pitch><step>C</step><octave>5</octave></pitch><duration>8</duration></note>`;
    const xml = score([
      { id: "P1", name: "Piano", measures: [measure(1, ["C4", ["E4", 2, "chord"], ["G4", 6]], { attrs: attrs(-2) }), `<measure number="2">${voices}</measure>`] },
    ]);
    expect(flat(melodyFromMusicXml(xml, tune).notes)).toEqual(["1.1:1:E4", "1.2:3:G4", "2.1:4:C5"]);
  });

  it("leaves a marked pickup out and says so", () => {
    const xml = score([
      { id: "P1", name: "Melody", measures: [measure(0, ["D4"], { attrs: attrs(-2), implicit: true }), measure(1, [["F4", 8]]), measure(2, [["G4", 8]])] },
    ]);
    const r = melodyFromMusicXml(xml, tune);
    expect(flat(r.notes)).toEqual(["1.1:4:F4", "2.1:4:G4"]);
    expect(r.warnings.join(" ")).toMatch(/1-beat pickup/);
  });

  it("plays repeats and endings out when that is what fills the chart's form", () => {
    // |: A | B :| ... as written: |: m1 | m2 [1. m3 :| [2. m4 || = 4 written bars, 6 played
    const xml = score([
      {
        id: "P1",
        name: "Melody",
        measures: [
          measure(1, [["C5", 8]], { attrs: attrs(-2), left: '<repeat direction="forward"/>' }),
          measure(2, [["D5", 8]]),
          measure(3, [["E5", 8]], { left: '<ending number="1" type="start"/>', right: '<ending number="1" type="stop"/><repeat direction="backward"/>' }),
          measure(4, [["F5", 8]], { left: '<ending number="2" type="start"/>', right: '<ending number="2" type="stop"/>' }),
        ],
      },
    ]);
    const six = chart(6);
    const r = melodyFromMusicXml(xml, six);
    expect(r.unrolled).toBe(true);
    expect(r.fileBars).toBe(4);
    expect(r.notes.map((n) => n.pitch)).toEqual(["C5", "D5", "E5", "C5", "D5", "F5"]);
    // when the chart is as long as the score is written, nothing is unrolled
    const four = melodyFromMusicXml(xml, chart(4));
    expect(four.unrolled).toBe(false);
    expect(four.notes.map((n) => n.pitch)).toEqual(["C5", "D5", "E5", "F5"]);
    // a chart that matches neither gets a warning, not a guess
    expect(melodyFromMusicXml(xml, chart(5)).warnings.join(" ")).toMatch(/has 4 bars \(6 with repeats played out\)/);
  });

  it("moves the melody into the chart's key, and keeps the file's key when asked", () => {
    const xml = score([{ id: "P1", name: "Melody", measures: [measure(1, ["G4", "B4", "D5", "G5"], { attrs: attrs(1) }), measure(2, [["F#4", 8]])] }]);
    const r = melodyFromMusicXml(xml, tune); // the file is in G, the chart in Bb: up 3
    expect(r.transposed).toBe(3);
    expect(r.notes.map((n) => n.pitch)).toEqual(["Bb4", "D5", "F5", "Bb5", "A4"]);
    expect(r.warnings.join(" ")).toMatch(/in G and this chart in Bb: .* 3 semitones up/);
    const kept = melodyFromMusicXml(xml, tune, { transpose: 0 });
    expect(kept.transposed).toBe(0);
    expect(kept.notes.map((n) => n.pitch)).toEqual(["G4", "B4", "D5", "G5", "F#4"]);
  });

  it("picks the melody part, and takes another when asked", () => {
    const bass = measure(1, [["C2", 4], ["G2", 4]], { attrs: attrs(-2) });
    const lead = measure(1, ["C5", "D5", "E5", "F5"], { attrs: attrs(-2) });
    const xml = score([
      { id: "P1", name: "Bass", measures: [bass, measure(2, [["C2", 8]])] },
      { id: "P2", name: "Voice", measures: [lead, measure(2, [["G5", 8]])] },
    ]);
    const r = melodyFromMusicXml(xml, tune);
    expect(r.part).toBe(1);
    expect(r.parts.map((p) => p.name)).toEqual(["Bass", "Voice"]);
    expect(melodyFromMusicXml(xml, tune, { part: 0 }).notes[0].pitch).toBe("C2");
  });

  it("warns on a bar-count mismatch, drops notes past the form, and rejects non-scores", () => {
    const xml = score([{ id: "P1", name: "Melody", measures: [measure(1, [["C5", 8]], { attrs: attrs(-2) }), measure(2, [["D5", 8]]), measure(3, [["E5", 8]])] }]);
    const r = melodyFromMusicXml(xml, tune);
    expect(r.notes).toHaveLength(2);
    expect(r.warnings.join(" ")).toMatch(/3 bars and this chart has 2/);
    expect(r.warnings.join(" ")).toMatch(/1 note past the end/);
    expect(() => melodyFromMusicXml("<html/>", tune)).toThrow(/isn't a MusicXML/);
    expect(() => melodyFromMusicXml(score([{ id: "P1", name: "x", measures: [measure(1, [["r", 8]], { attrs: attrs(0) })] }]), tune)).toThrow(/no notes/);
    expect(formBars(tune)).toBe(2);
  });
});
