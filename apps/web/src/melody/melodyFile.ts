import { melodyFromMidi, melodyFromMusicXml, type NoteEvent, type Tune } from "@reharm/theory-core";
import { unzip } from "./zip";

/*
 * A melody file the player picked: MusicXML (.musicxml, .xml, or compressed .mxl) or a MIDI file.
 * Reading is on the device; nothing is uploaded. `loadSource` identifies and unpacks the file once;
 * `readSource` turns it into notes for a tune, and runs again when a choice changes (the part, the
 * key, a pickup) without touching the file.
 */

export type MelodySource = { kind: "midi"; bytes: Uint8Array } | { kind: "musicxml"; xml: string };

export interface FileMelody {
  notes: NoteEvent[];
  warnings: string[];
  /** The parts (MusicXML) or tracks (MIDI) with notes, to choose between. */
  parts: { index: number; name: string; notes: number }[];
  part: number;
  title?: string;
  /** MusicXML: the key the file is written in, and how far the melody moved into the chart's key. */
  fileKey?: { tonic: string; mode: "major" | "minor" };
  transposed: number;
}

export interface ReadOptions {
  part?: number;
  /** MIDI: beats before the first bar line. */
  pickupBeats?: number;
  /** MusicXML: false keeps the file's own key. */
  intoChartKey?: boolean;
}

const starts = (b: Uint8Array, s: string) => [...s].every((c, i) => b[i] === c.charCodeAt(0));

function decodeText(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  return new TextDecoder("utf-8").decode(bytes);
}

/** A PDF or a picture is not read for notes: it is shown beside the entry boxes to copy from. */
export function pageKindOf(bytes: Uint8Array): "pdf" | "image" | null {
  if (starts(bytes, "%PDF")) return "pdf";
  const webp = starts(bytes, "RIFF") && [..."WEBP"].every((c, i) => bytes[8 + i] === c.charCodeAt(0));
  if (starts(bytes, "\x89PNG") || (bytes[0] === 0xff && bytes[1] === 0xd8) || starts(bytes, "GIF8") || webp) return "image";
  // HEIC/HEIF (iPhone photos): "ftyp" at byte 4 with a heic/heix/mif1 brand; Safari's picker usually converts to JPEG, but not always
  if (String.fromCharCode(...bytes.slice(4, 8)) === "ftyp" && /^(heic|heix|mif1|msf1)/.test(String.fromCharCode(...bytes.slice(8, 12)))) return "image";
  return null;
}

/** Identify a file by its first bytes (a name can lie, and iPad downloads lose extensions) and unpack it. */
export async function sourceOf(bytes: Uint8Array): Promise<MelodySource> {
  if (starts(bytes, "MThd")) return { kind: "midi", bytes };
  // the panel shows these as a page to copy from (see pageKindOf); notes are never read out of them
  if (starts(bytes, "%PDF")) throw new Error("That's a PDF: it can be shown as a page to copy from, but it has no notes to read.");
  if (pageKindOf(bytes)) throw new Error("That's a picture: it can be shown as a page to copy from, but it has no notes to read.");
  if (starts(bytes, "PK\x03\x04")) {
    const files = await unzip(bytes);
    const container = files.get("META-INF/container.xml");
    let name = container ? /full-path\s*=\s*["']([^"']+)["']/.exec(decodeText(container))?.[1] : undefined;
    name ??= [...files.keys()].find((n) => !n.startsWith("META-INF/") && /\.(musicxml|xml)$/i.test(n));
    const inner = name ? files.get(name) : undefined;
    if (!inner) throw new Error("There's no score inside that compressed file.");
    return { kind: "musicxml", xml: decodeText(inner) };
  }
  const text = decodeText(bytes).trimStart();
  if (text.startsWith("<")) return { kind: "musicxml", xml: text };
  throw new Error("That isn't a MusicXML (.mxl, .musicxml) or MIDI (.mid) file.");
}

export async function loadSource(file: File): Promise<MelodySource> {
  return sourceOf(new Uint8Array(await file.arrayBuffer()));
}

type Chart = Pick<Tune, "key" | "meter" | "sections" | "formOrder" | "harmony">;

export function readSource(src: MelodySource, tune: Chart, opts: ReadOptions = {}): FileMelody {
  if (src.kind === "midi") {
    const r = melodyFromMidi(src.bytes, tune, { track: opts.part, pickupBeats: opts.pickupBeats });
    return { notes: r.notes, warnings: r.warnings, parts: r.tracks.map((t) => ({ index: t.index, name: t.name, notes: t.notes })), part: r.track, transposed: 0 };
  }
  const r = melodyFromMusicXml(src.xml, tune, { part: opts.part, transpose: opts.intoChartKey === false ? 0 : "auto" });
  return { notes: r.notes, warnings: r.warnings, parts: r.parts, part: r.part, title: r.title || undefined, fileKey: r.fileKey, transposed: r.transposed };
}
