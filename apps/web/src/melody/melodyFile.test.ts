import { iGotRhythm } from "@reharm/theory-core";
import { deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { pageKindOf, readSource, sourceOf } from "./melodyFile";
import { unzip } from "./zip";

const enc = (s: string) => new TextEncoder().encode(s);
const le = (n: number, bytes: number) => Array.from({ length: bytes }, (_, i) => (n >>> (8 * i)) & 255);

/** A zip of the given files (deflated, or stored when `store`), as an .mxl is. */
function zip(files: Record<string, string>, store = false): Uint8Array {
  const out: number[] = [];
  const central: number[] = [];
  for (const [name, text] of Object.entries(files)) {
    const raw = enc(text);
    const data = store ? raw : new Uint8Array(deflateRawSync(raw));
    const nm = [...enc(name)];
    const at = out.length;
    out.push(...le(0x04034b50, 4), ...le(20, 2), ...le(0, 2), ...le(store ? 0 : 8, 2), ...le(0, 4), ...le(0, 4), ...le(data.length, 4), ...le(raw.length, 4), ...le(nm.length, 2), ...le(0, 2), ...nm, ...data);
    central.push(...le(0x02014b50, 4), ...le(20, 2), ...le(20, 2), ...le(0, 2), ...le(store ? 0 : 8, 2), ...le(0, 4), ...le(0, 4), ...le(data.length, 4), ...le(raw.length, 4), ...le(nm.length, 2), ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(0, 4), ...le(at, 4), ...nm);
  }
  const cdAt = out.length;
  out.push(...central, ...le(0x06054b50, 4), ...le(0, 2), ...le(0, 2), ...le(Object.keys(files).length, 2), ...le(Object.keys(files).length, 2), ...le(central.length, 4), ...le(cdAt, 4), ...le(0, 2));
  return new Uint8Array(out);
}

const XML = `<?xml version="1.0"?><score-partwise><part-list><score-part id="P1"><part-name>Melody</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><key><fifths>-2</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes><note><pitch><step>D</step><octave>5</octave></pitch><duration>4</duration></note></measure></part></score-partwise>`;
const container = `<container><rootfiles><rootfile full-path="score.xml"/></rootfiles></container>`;

describe("unzip", () => {
  it("reads deflated and stored entries", async () => {
    for (const store of [false, true]) {
      const files = await unzip(zip({ "a.txt": "hello hello hello", "dir/b.txt": "world" }, store));
      expect(new TextDecoder().decode(files.get("a.txt"))).toBe("hello hello hello");
      expect(new TextDecoder().decode(files.get("dir/b.txt"))).toBe("world");
    }
  });
  it("rejects bytes that aren't a zip", async () => {
    await expect(unzip(enc("PK\x03\x04 not really"))).rejects.toThrow(/damaged/);
  });
});

describe("pageKindOf", () => {
  it("tells a PDF and pictures from music files by their bytes", () => {
    expect(pageKindOf(enc("%PDF-1.7"))).toBe("pdf");
    expect(pageKindOf(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe("image");
    expect(pageKindOf(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image");
    expect(pageKindOf(enc("RIFF\0\0\0\0WEBPVP8 "))).toBe("image");
    expect(pageKindOf(enc("\0\0\0\x18ftypheic"))).toBe("image");
    // a WAV is RIFF too, and is not a page
    expect(pageKindOf(enc("RIFF\0\0\0\0WAVEfmt "))).toBeNull();
    expect(pageKindOf(new Uint8Array([0x4d, 0x54, 0x68, 0x64]))).toBeNull();
    expect(pageKindOf(enc("<score-partwise/>"))).toBeNull();
  });
});

describe("sourceOf / readSource", () => {
  const chart = { ...iGotRhythm, sections: [{ id: "A", label: "A", startBar: 1, bars: 1 }], formOrder: ["A"], key: { tonic: "Bb", mode: "major" as const } };

  it("opens a compressed .mxl through its container, and plain MusicXML", async () => {
    const mxl = await sourceOf(zip({ "META-INF/container.xml": container, "score.xml": XML }));
    expect(mxl.kind).toBe("musicxml");
    const r = readSource(mxl, chart);
    expect(r.notes.map((n) => `${n.at.bar}.${n.at.beat}:${n.beats}:${n.pitch}`)).toEqual(["1.1:4:D5"]);
    expect(r.parts[0].name).toBe("Melody");
    expect((await sourceOf(enc(XML))).kind).toBe("musicxml");
    // a UTF-8 byte-order mark and leading whitespace are fine
    expect((await sourceOf(enc("﻿\n" + XML))).kind).toBe("musicxml");
  });

  it("falls back to the first xml inside a zip with no container", async () => {
    expect((await sourceOf(zip({ "song.musicxml": XML }))).kind).toBe("musicxml");
  });

  it("recognises MIDI by its bytes, and says plainly what it can't read", async () => {
    expect((await sourceOf(new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6]))).kind).toBe("midi");
    await expect(sourceOf(enc("%PDF-1.7 ..."))).rejects.toThrow(/PDF/);
    await expect(sourceOf(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).rejects.toThrow(/picture/);
    await expect(sourceOf(enc("just some words"))).rejects.toThrow(/isn't a MusicXML/);
  });
});
