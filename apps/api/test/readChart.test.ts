import { describe, expect, it } from "vitest";
import Anthropic from "@anthropic-ai/sdk";
import { readTypedChanges } from "@reharm/theory-core";
import { FAST_MODEL, MAX_IMAGE_BYTES, MAX_PAGE_BYTES, pdfPageCount, playingOrder, readChart, ReadError, SHARP_MODEL, sniffPage, tidyBar, type ReadClient } from "../src/readChart";

// ── tiny fake pages: only their headers matter here ──
function png(width: number) {
  const b = new Uint8Array(32);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  new DataView(b.buffer).setUint32(16, width);
  return b;
}
function jpeg(width: number) {
  // SOI, an APP0 segment of 16 bytes, then SOF0 (length 17, precision 8, height 600, width)
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, ...Array(14).fill(0), 0xff, 0xc0, 0x00, 0x11, 0x08, 0x02, 0x58, width >> 8, width & 0xff, ...Array(12).fill(0)]);
}
const pdf = new TextEncoder().encode("%PDF-1.7\n...");

type Printed = { chords: string; repeatStart: boolean; repeatEnd: boolean; ending: number };
type Answer = Partial<{ title: string; keyTonic: string; minor: boolean; meter: string; bars: (string | Printed)[]; unsure: number[]; notes: string[] }>;
const bar = (chords: string, marks: Partial<Printed> = {}): Printed => ({ chords, repeatStart: false, repeatEnd: false, ending: 0, ...marks });
const answer = (a: Answer) => ({
  title: "",
  keyTonic: "F",
  minor: false,
  meter: "4/4",
  unsure: [],
  notes: [],
  ...a,
  bars: (a.bars ?? []).map((b) => (typeof b === "string" ? bar(b) : b)),
});

/** A stub that answers per model and records which models were asked and what they were sent. */
function stub(byModel: Record<string, Answer | "refusal">) {
  const calls: { model: string; content: any[] }[] = [];
  const client: ReadClient = {
    beta: {
      messages: {
        parse: async (params: any) => {
          calls.push({ model: params.model, content: params.messages[0].content });
          const a = byModel[params.model];
          return a === "refusal" || !a
            ? { stop_reason: "refusal", parsed_output: null, model: params.model, usage: { input_tokens: 1, output_tokens: 1 } }
            : { stop_reason: "end_turn", parsed_output: answer(a), model: params.model, usage: { input_tokens: 1, output_tokens: 1 } };
        },
      },
    },
  };
  return { client, calls, models: () => calls.map((c) => c.model) };
}

const CLEAN = { title: "Test Blues", bars: ["F7", "Bb7", "F7", "Cm7 F7", "Bb7", "", "F7", "D7"] };

describe("sniffPage", () => {
  it("tells PDFs and pictures apart by their bytes, with the width a header gives", () => {
    expect(sniffPage(pdf)).toEqual({ kind: "pdf" });
    expect(sniffPage(png(1234))).toEqual({ kind: "image", mediaType: "image/png", width: 1234 });
    expect(sniffPage(jpeg(3024))).toEqual({ kind: "image", mediaType: "image/jpeg", width: 3024 });
    expect(sniffPage(new TextEncoder().encode("hello"))).toBeNull();
  });
});

describe("playingOrder", () => {
  const play = (bars: Printed[]) => playingOrder(bars).bars.join(" | ");

  it("plays a section between repeat signs twice, then goes on", () => {
    expect(play([bar("A"), bar("B", { repeatStart: true }), bar("C", { repeatEnd: true }), bar("D")])).toBe("A | B | C | B | C | D");
  });

  it("repeats from the top when there is no start sign", () => {
    expect(play([bar("A"), bar("B", { repeatEnd: true }), bar("C")])).toBe("A | B | A | B | C");
  });

  it("takes each numbered ending on its own pass, three endings included", () => {
    expect(play([bar("A", { repeatStart: true }), bar("B", { ending: 1, repeatEnd: true }), bar("C", { ending: 2 }), bar("D")])).toBe("A | B | A | C | D");
    expect(
      play([bar("A", { repeatStart: true }), bar("B", { ending: 1, repeatEnd: true }), bar("C", { ending: 2, repeatEnd: true }), bar("D", { ending: 3 }), bar("E")]),
    ).toBe("A | B | A | C | A | D | E");
  });

  it("handles two repeated sections in a row (AABB)", () => {
    expect(play([bar("A", { repeatStart: true }), bar("B", { repeatEnd: true }), bar("C", { repeatStart: true }), bar("D", { repeatEnd: true })])).toBe(
      "A | B | A | B | C | D | C | D",
    );
  });

  it("plays a start sign with no end sign once", () => {
    expect(play([bar("A", { repeatStart: true }), bar("B"), bar("C")])).toBe("A | B | C");
  });
});

describe("tidyBar", () => {
  it("turns a font's spellings into ones the importer reads", () => {
    expect(tidyBar("BbmA7  EbmA7")).toBe("Bbmaj7 Ebmaj7");
    expect(tidyBar("Gm Gb7(b13 / #9)")).toBe("Gm Gb7(b13#9)");
    // and the Type-the-changes box takes what comes out
    expect(() => readTypedChanges([tidyBar("Gm Gb7(b13/#9)"), tidyBar("BbmA7")].join(" | "))).not.toThrow();
    // a real minor chord and a minor-major one are left alone
    expect(tidyBar("Cm7 CmMaj7")).toBe("Cm7 CmMaj7");
  });
});

describe("readChart", () => {
  it("returns the fast model's reading when every chord reads cleanly", async () => {
    const s = stub({ [FAST_MODEL]: CLEAN });
    const r = await readChart(jpeg(3024), { client: s.client });
    expect(s.models()).toEqual([FAST_MODEL]);
    expect(r).toMatchObject({ title: "Test Blues", tonic: "F", minor: false, bars: CLEAN.bars, unsure: [], model: FAST_MODEL });
    expect(s.calls[0].content[0]).toMatchObject({ type: "image", source: { type: "base64", media_type: "image/jpeg" } });
  });

  it("sends a PDF as a document", async () => {
    const s = stub({ [FAST_MODEL]: CLEAN });
    await readChart(pdf, { client: s.client });
    expect(s.calls[0].content[0]).toMatchObject({ type: "document", source: { type: "base64", media_type: "application/pdf" } });
  });

  it("sends a small picture straight to the sharper model", async () => {
    const s = stub({ [SHARP_MODEL]: CLEAN });
    await readChart(png(400), { client: s.client });
    expect(s.models()).toEqual([SHARP_MODEL]);
  });

  it("keeps the fast reading when it marked only a couple of bars unsure: those are for the player to check", async () => {
    const s = stub({ [FAST_MODEL]: { ...CLEAN, unsure: [4, 6] } });
    const r = await readChart(jpeg(3024), { client: s.client });
    expect(s.models()).toEqual([FAST_MODEL]);
    expect(r.unsure).toEqual([4, 6]);
  });

  it("asks the sharper model when the fast one is unsure of several bars, and keeps its answer", async () => {
    const s = stub({ [FAST_MODEL]: { ...CLEAN, unsure: [2, 4, 6] }, [SHARP_MODEL]: { ...CLEAN, bars: [...CLEAN.bars.slice(0, 3), "Cm7 F7b9", ...CLEAN.bars.slice(4)] } });
    const r = await readChart(jpeg(3024), { client: s.client });
    expect(s.models()).toEqual([FAST_MODEL, SHARP_MODEL]);
    expect(r.bars[3]).toBe("Cm7 F7b9");
    expect(r.model).toBe(SHARP_MODEL);
  });

  it("flags a chord the importer can't read as unsure, and asks the sharper model", async () => {
    const s = stub({ [FAST_MODEL]: { ...CLEAN, bars: ["F7", "Bb7?!"] }, [SHARP_MODEL]: "refusal" });
    const r = await readChart(jpeg(3024), { client: s.client });
    expect(s.models()).toEqual([FAST_MODEL, SHARP_MODEL]);
    // the sharp model declined: the fast reading stands, with the bad bar flagged
    expect(r.bars).toEqual(["F7", "Bb7?!"]);
    expect(r.unsure).toEqual([2]);
  });

  it("tidies the answer: trailing empty bars, out-of-range unsure bars, a key spelled with a sharp, a non-4/4 meter", async () => {
    const s = stub({ [FAST_MODEL]: { bars: ["F#m7", " B7 ", "", ""], keyTonic: "F#", minor: true, unsure: [0, 7], meter: "3/4", notes: [" "] } });
    const r = await readChart(jpeg(3024), { client: s.client });
    expect(r.bars).toEqual(["F#m7", "B7"]);
    expect(r.tonic).toBe("Gb");
    expect(r.minor).toBe(true);
    expect(r.meter).toBe("3/4");
    expect(r.notes).toEqual([]);
  });

  it("writes out a repeat with two endings, and marks every played copy of an unsure printed bar", async () => {
    const s = stub({
      [FAST_MODEL]: {
        bars: [bar("C", { repeatStart: true }), "Dm7", bar("G7", { ending: 1, repeatEnd: true }), bar("C6", { ending: 2 }), "F"],
        unsure: [2],
      },
    });
    const r = await readChart(jpeg(3024), { client: s.client });
    expect(r.bars).toEqual(["C", "Dm7", "G7", "C", "Dm7", "C6", "F"]);
    expect(r.unsure).toEqual([2, 5]);
    expect(r.notes[0]).toMatch(/5 printed bars play as 7/);
  });

  it("drops a chordless pickup bar, keeping its repeat sign and the unsure bar numbers in line", async () => {
    const s = stub({ [FAST_MODEL]: { bars: [bar("", { repeatStart: true }), "Cm7", bar("F7", { repeatEnd: true }), "Bb"], unsure: [3] } });
    const r = await readChart(jpeg(3024), { client: s.client });
    expect(r.bars).toEqual(["Cm7", "F7", "Cm7", "F7", "Bb"]);
    expect(r.unsure).toEqual([2, 4]);
    expect(r.notes).toContain("Left out an opening bar with no chord (a pickup?).");
  });

  it("keeps the first reading when the second look fails at the API", async () => {
    const s = stub({ [FAST_MODEL]: { ...CLEAN, unsure: [1, 2, 3] } });
    const parse = s.client.beta.messages.parse;
    s.client.beta.messages.parse = async (p: any) => {
      if (p.model === SHARP_MODEL) throw new Anthropic.APIError(529, { type: "overloaded_error" }, "Overloaded", new Headers());
      return parse(p);
    };
    const r = await readChart(jpeg(3024), { client: s.client });
    expect(r.model).toBe(FAST_MODEL);
    expect(r.bars).toEqual(CLEAN.bars);
  });

  it("refuses a PDF of many pages and a picture over 5 MB, before calling anything", async () => {
    const s = stub({});
    const book = new TextEncoder().encode(`%PDF-1.7\n<< /Type /Pages /Count 6 >>\n${"<< /Type /Page >>\n".repeat(6)}`);
    expect(pdfPageCount(book)).toBe(6);
    await expect(readChart(book, { client: s.client })).rejects.toThrow(/6 pages/);
    const huge = new Uint8Array(MAX_IMAGE_BYTES + 1);
    huge.set(jpeg(3024));
    await expect(readChart(huge, { client: s.client })).rejects.toMatchObject({ status: 413 });
    expect(s.calls).toEqual([]);
    expect(pdfPageCount(new TextEncoder().encode("%PDF-1.7\n<< /Type /Page >>"))).toBe(1);
  });

  it("refuses what isn't a page before calling anything", async () => {
    const s = stub({});
    await expect(readChart(new TextEncoder().encode("hello"), { client: s.client })).rejects.toMatchObject({ status: 415 });
    const heic = new Uint8Array([0, 0, 0, 24, ...new TextEncoder().encode("ftypheic"), 0, 0, 0, 0]);
    await expect(readChart(heic, { client: s.client })).rejects.toThrow(/HEIC/);
    await expect(readChart(new Uint8Array(MAX_PAGE_BYTES + 1).fill(0x25), { client: s.client })).rejects.toMatchObject({ status: 413 });
    await expect(readChart(new Uint8Array(), { client: s.client })).rejects.toBeInstanceOf(ReadError);
    expect(s.calls).toEqual([]);
  });

  it("says so when no chord symbols were found", async () => {
    const s = stub({ [FAST_MODEL]: { bars: ["", ""] }, [SHARP_MODEL]: { bars: [] } });
    await expect(readChart(jpeg(3024), { client: s.client })).rejects.toMatchObject({ status: 422 });
  });
});
