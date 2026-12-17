import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { chroma, KEYS, parseTypedChord } from "@reharm/theory-core";
import { z } from "zod";

/*
 * Reads the chord symbols off a lead-sheet photo or PDF so the player doesn't have to type them.
 * A vision model only transcribes what is printed (it never computes or fills in a note), and the
 * player checks every bar before anything is imported. The page is sent to Anthropic and dropped:
 * nothing here stores or logs it.
 *
 * The fast model reads first. The sharper one takes over when the picture is small (the fast one
 * misread small web images in the 2026-12-14 test) or when the fast one's answer has a chord that
 * can't be read or a bar it wasn't sure of.
 */

export const FAST_MODEL = process.env.READ_MODEL_FAST || "claude-haiku-5-5";
export const SHARP_MODEL = process.env.READ_MODEL_SHARP || "claude-sonnet-5-5";

/** Bigger than any phone photo or lead-sheet PDF needs; the API's own request limit is 32 MB. */
export const MAX_PAGE_BYTES = 10 * 1024 * 1024;

/** An image narrower than this goes straight to the sharper model (in the test, the fast one misread 325–469 px pages and read 798–950 px photos). */
const SMALL_IMAGE_PX = 600;

const SYSTEM_PROMPT = `You transcribe the chord symbols on a jazz lead sheet (a photo or a PDF) so a pianist can check them and practise reharmonizing the tune.

Transcribe only what is printed or handwritten on the page. Never add, correct or complete chords from your memory of a tune, even when you recognise it. When a symbol is hard to read, give your best reading of the marks themselves and list its bar in "unsure".

bars: every bar exactly as printed, once each, top to bottom and left to right, system by system. Count the barlines carefully: one entry per measure, including measures with no chord symbol. Do not write out repeats; mark them instead (the app writes them out).
- chords: the chord symbols above that bar, separated by one space in the order they are played: "Dm7 G7". "" when the bar has no new chord symbol (the previous chord holds, or a one-bar repeat sign). "N.C." for a printed no-chord.
- repeatStart: true when the bar begins with a start-repeat sign (a thick barline then two dots).
- repeatEnd: true when the bar ends with an end-repeat sign (two dots then a thick barline).
- A double barline without dots (two thin lines, or thin then thick) only ends a section: it is not a repeat sign.
- ending: the number of the volta bracket ("1.", "2.") over the bar, 0 when there is none.
- Do not follow D.C., D.S., segno or Coda signs; mention them in "notes".
- If the page holds more than one tune, transcribe only the first and say so in "notes".
- Leave out pickup bars and anything that is not a bar of the form (intro text, tempo marks, lyrics).

Chord spelling (plain ASCII): root A-G with "b" or "#", then the quality, then any alterations, then "/bass" for a slash chord.
- Qualities: "" (major triad), "maj7", "maj9", "6", "69", "m", "m7", "m9", "m6", "mmaj7", "7", "9", "13", "7sus", "m7b5", "dim", "dim7", "aug", "7alt".
- Alterations follow the quality without parentheses: "7b9", "7#11", "7b9b13", "7#9#5", "maj7#11".
- Read a triangle, "ma7", "MA7" or "mA7" as "maj7", a dash as "m", a circle with a slash as "m7b5", a plain circle as "dim". Write the app's spelling above, not the page's font.
- Stacked alterations become one run: b13 over #9 is "7b13#9".

title: the tune's title as printed, or "" if none is visible.
keyTonic and minor: the key, from the key signature and the opening and final chords. keyTonic is one of C, Db, D, Eb, E, F, Gb, G, Ab, A, Bb, B.
meter: the printed time signature, such as "4/4"; "4/4" if none is printed.
unsure: the 1-based numbers of the bars (in your "bars" list) whose chords you could not read with confidence.
notes: short sentences about anything the pianist should check (a D.S. or coda you did not follow, a smudged corner, a second tune). Empty when there is nothing.`;

const PrintedBarSchema = z.object({ chords: z.string(), repeatStart: z.boolean(), repeatEnd: z.boolean(), ending: z.number() });
type PrintedBar = z.infer<typeof PrintedBarSchema>;

const ReadingSchema = z.object({
  title: z.string(),
  keyTonic: z.string(),
  minor: z.boolean(),
  meter: z.string(),
  bars: z.array(PrintedBarSchema),
  unsure: z.array(z.number()),
  notes: z.array(z.string()),
});
type Reading = z.infer<typeof ReadingSchema>;

/** The fast model's reading stands when no chord is unreadable and it marked at most this many bars unsure. */
const UNSURE_BARS_OK = 2;

/**
 * The printed bars in the order they are played: each repeat twice (or once per numbered ending),
 * each ending on its own pass. `from` is the printed index of every bar played. Deterministic, so the
 * model only reads marks off the page and never decides the form.
 */
export function playingOrder(printed: PrintedBar[]): { bars: string[]; from: number[] } {
  const bars: string[] = [];
  const from: number[] = [];
  let start = 0; // where the current repeat goes back to
  let pass = 1;
  let back = -1; // the furthest repeat sign jumped back from, while its passes last
  let i = 0;
  while (i < printed.length && bars.length < printed.length * 4) {
    const b = printed[i];
    // past the repeated section and its endings: a new section starts here
    if (back >= 0 && i > back && b.ending === 0) {
      pass = 1;
      back = -1;
      start = i;
    }
    if (b.repeatStart && pass === 1) start = i;
    if (b.ending > 0 && b.ending !== pass) {
      i++;
      continue;
    }
    bars.push(b.chords);
    from.push(i);
    if (b.repeatEnd) {
      let passes = 2;
      for (let j = i; j < printed.length && (j === i || printed[j].ending > 0); j++) passes = Math.max(passes, printed[j].ending);
      if (pass < passes) {
        back = Math.max(back, i);
        pass++;
        i = start;
        continue;
      }
      if (b.ending === 0) {
        pass = 1;
        back = -1;
        start = i + 1;
      }
    }
    i++;
  }
  return { bars, from };
}

export interface ChartReading {
  title: string;
  /** One of KEYS. */
  tonic: (typeof KEYS)[number];
  minor: boolean;
  meter: string;
  bars: string[];
  /** 1-based bars to check first: the model wasn't sure, or a chord can't be read. */
  unsure: number[];
  notes: string[];
  model: string;
}

export class ReadError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 401 | 413 | 415 | 422 | 429 | 502 | 503,
  ) {
    super(message);
  }
}

// ── the page ──

type Page = { kind: "pdf" } | { kind: "image"; mediaType: "image/png" | "image/jpeg" | "image/gif" | "image/webp"; width: number | null };

const starts = (b: Uint8Array, s: string) => [...s].every((c, i) => b[i] === c.charCodeAt(0));

/** What the bytes are (a file name or a Content-Type can lie), and an image's width when the header gives it cheaply. */
export function sniffPage(b: Uint8Array): Page | null {
  if (starts(b, "%PDF")) return { kind: "pdf" };
  if (starts(b, "\x89PNG")) return { kind: "image", mediaType: "image/png", width: b.length >= 24 ? new DataView(b.buffer, b.byteOffset).getUint32(16) : null };
  if (b[0] === 0xff && b[1] === 0xd8) return { kind: "image", mediaType: "image/jpeg", width: jpegWidth(b) };
  if (starts(b, "GIF8")) return { kind: "image", mediaType: "image/gif", width: b.length >= 8 ? b[6] | (b[7] << 8) : null };
  if (starts(b, "RIFF") && [..."WEBP"].every((c, i) => b[8 + i] === c.charCodeAt(0))) return { kind: "image", mediaType: "image/webp", width: null };
  return null;
}

/** The width in a JPEG's start-of-frame marker; null if there is none in the bytes. */
function jpegWidth(b: Uint8Array): number | null {
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker === 0xff) {
      i++; // fill byte
      continue;
    }
    const len = (b[i + 2] << 8) | b[i + 3];
    // SOF0–SOF15, except DHT (C4), JPG (C8) and DAC (CC)
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) return (b[i + 7] << 8) | b[i + 8];
    i += 2 + len;
  }
  return null;
}

const HEIC = (b: Uint8Array) => String.fromCharCode(...b.slice(4, 8)) === "ftyp" && /^(heic|heix|mif1|msf1)/.test(String.fromCharCode(...b.slice(8, 12)));

// ── the client, narrowed to the one call this file makes (tests pass a stub; no network in tests) ──

type ParseParams = Parameters<Anthropic["beta"]["messages"]["parse"]>[0];
interface ParseResult {
  stop_reason: string | null;
  parsed_output: Reading | null;
  model: string;
  usage: { input_tokens: number; output_tokens: number };
}
export interface ReadClient {
  beta: { messages: { parse(params: ParseParams): Promise<ParseResult> } };
}

let defaultClient: ReadClient | null = null;
const getDefaultClient = () => (defaultClient ??= new Anthropic() as unknown as ReadClient);

function ask(client: ReadClient, model: string, page: Page, base64: string): Promise<ParseResult> {
  const sharp = model === SHARP_MODEL;
  return client.beta.messages.parse({
    model,
    max_tokens: 16000,
    // each model's own default, set explicitly
    output_config: { effort: sharp ? "high" : "medium", format: betaZodOutputFormat(ReadingSchema) },
    // a refusal on the sharp model is retried on a fallback inside the same call; the fast model has none,
    // and a refusal there sends the page to the sharp model anyway
    ...(sharp ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          page.kind === "pdf"
            ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } }
            : { type: "image", source: { type: "base64", media_type: page.mediaType, data: base64 } },
          { type: "text", text: "Transcribe this lead sheet's chords." },
        ],
      },
    ],
  });
}

/**
 * Spellings a model copies from the page's font that the importer doesn't take: "BbmA7" (a stylised
 * "ma7", not minor-major) and stacked alterations written "7(b13/#9)". Takes a bar's chords, returns them one space apart.
 */
export function tidyBar(chords: string): string {
  return chords
    .replace(/\(([^)]*)\)/g, (_, inner: string) => `(${inner.replace(/[/,\s]/g, "")})`)
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.replace(/^([A-G][b#♭♯]?)mA(?=7|9|13|\(|$)/, "$1maj"))
    .join(" ");
}

const HOLD = /^(?:\/|%|N\.?C\.?)$/i;

/** 1-based bars with a chord the Type-the-changes box can't read (its own parser decides). */
function unreadableBars(bars: string[]): number[] {
  return bars.flatMap((b, i) => (b.split(/\s+/).some((t) => t && !HOLD.test(t) && !parseTypedChord(t)) ? [i + 1] : []));
}

/** Tidy the model's answer into what the Type-the-changes box fills in. */
function toChartReading(r: Reading, model: string): ChartReading {
  const printed = r.bars.map((b) => ({ ...b, chords: tidyBar(b.chords), ending: Number.isInteger(b.ending) && b.ending > 0 ? b.ending : 0 }));
  // A chart can't open on a held chord: leading bars without one are a pickup or an intro the model kept.
  // Their repeat sign, if any, moves to the first bar with a chord.
  let lead = 0;
  while (lead < printed.length - 1 && !printed[lead].chords && !printed[lead].repeatEnd && !printed[lead].ending) lead++;
  if (lead && printed.slice(0, lead).some((b) => b.repeatStart)) printed[lead] = { ...printed[lead], repeatStart: true };
  printed.splice(0, lead);
  const order = playingOrder(printed);
  const bars = order.bars;
  while (bars.length && !bars[bars.length - 1]) bars.pop();
  order.from.length = bars.length;
  const tonic = KEYS.find((k) => {
    try {
      return chroma(k) === chroma(r.keyTonic.trim());
    } catch {
      return false;
    }
  });
  // the model numbers printed bars; the grid shows every bar played, so a printed bar can be in it twice
  const unsurePrinted = new Set(r.unsure.map((n) => n - 1 - lead));
  const unsure = new Set(order.from.flatMap((p, k) => (unsurePrinted.has(p) ? [k + 1] : [])));
  for (const bar of unreadableBars(bars)) unsure.add(bar);
  const meter = r.meter.trim() || "4/4";
  const notes = r.notes.map((n) => n.trim()).filter(Boolean);
  if (lead) notes.unshift(`Left out ${lead === 1 ? "an opening bar" : `${lead} opening bars`} with no chord (a pickup?).`);
  if (bars.length > new Set(order.from).size) notes.unshift(`Repeats written out: ${printed.length} printed bars play as ${bars.length}. Check the endings.`);
  return { title: r.title.trim(), tonic: tonic ?? "C", minor: r.minor, meter, bars, unsure: [...unsure].sort((a, b) => a - b), notes, model };
}

const usable = (res: ParseResult) => res.stop_reason !== "refusal" && res.stop_reason !== "max_tokens" && !!res.parsed_output;

export interface ReadDeps {
  client?: ReadClient;
  log?: (line: string) => void;
  /** Told about every model call, refused or not, so its cost counts against the budget. */
  onCall?: (model: string, usage: { input_tokens: number; output_tokens: number }) => void;
}

/** The chords on a lead-sheet page, for the player to check. Throws ReadError with an HTTP status. */
/** Anthropic's limit for one image sent inline (the web app shrinks photos well below it before sending). */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
/** Every PDF page is billed as input, so a whole fake book is refused; a lead sheet is a page or two. */
const MAX_PDF_PAGES = 4;

/** Page objects in a PDF; 0 when they are packed in compressed object streams and can't be counted cheaply. */
export function pdfPageCount(b: Uint8Array): number {
  return (Buffer.from(b.buffer, b.byteOffset, b.byteLength).toString("latin1").match(/\/Type\s*\/Page(?![a-zA-Z])/g) ?? []).length;
}

/** The page if the reader can take it, else a ReadError saying why. Costs nothing: call it before counting a visitor's page. */
export function checkPage(bytes: Uint8Array): Page {
  if (!bytes.length) throw new ReadError("No page was sent.", 400);
  if (bytes.length > MAX_PAGE_BYTES) throw new ReadError(`That file is over ${MAX_PAGE_BYTES / 1024 / 1024} MB. Try a smaller photo or a single page.`, 413);
  const page = sniffPage(bytes);
  if (!page) {
    throw new ReadError(
      HEIC(bytes) ? "That's an iPhone HEIC photo, which the reader can't open. Save or share it as JPEG and try again." : "That isn't a PDF or a picture (PNG, JPEG, GIF, WebP).",
      415,
    );
  }
  if (page.kind === "image" && bytes.length > MAX_IMAGE_BYTES) throw new ReadError("That picture is over 5 MB. Try a smaller photo or a screenshot of the page.", 413);
  const pages = page.kind === "pdf" ? pdfPageCount(bytes) : 0;
  if (pages > MAX_PDF_PAGES) {
    throw new ReadError(`That PDF has ${pages} pages. Save just the page with your tune (or take a screenshot of it) and try again.`, 413);
  }
  return page;
}

export async function readChart(bytes: Uint8Array, deps: ReadDeps = {}): Promise<ChartReading> {
  const page = checkPage(bytes);
  const log = deps.log ?? (() => {});
  const base64 = Buffer.from(bytes).toString("base64");
  let best: ChartReading | null = null;

  try {
    const client = deps.client ?? getDefaultClient();
    const small = page.kind === "image" && page.width !== null && page.width < SMALL_IMAGE_PX;

    for (const model of small ? [SHARP_MODEL] : [FAST_MODEL, SHARP_MODEL]) {
      let res: ParseResult;
      try {
        res = await ask(client, model, page, base64);
      } catch (err) {
        // the second look failed (overloaded, rate-limited, offline): the first reading still stands
        if (best?.bars.some(Boolean) && err instanceof Anthropic.APIError) {
          log(`[read-chart] ${model} failed (${err.status ?? "no status"}); keeping the first reading`);
          break;
        }
        throw err;
      }
      deps.onCall?.(res.model, res.usage);
      log(`[read-chart] ${res.model} · ${res.stop_reason} · ${res.usage.input_tokens} in / ${res.usage.output_tokens} out`);
      if (!usable(res)) continue;
      const reading = toChartReading(res.parsed_output!, res.model);
      const chords = reading.bars.some(Boolean);
      log(`[read-chart] ${res.model} · ${res.parsed_output!.bars.length} printed bars · ${res.parsed_output!.unsure.length} unsure · ${unreadableBars(reading.bars).length} unreadable`);
      // the sharp model's answer wins when there is one with chords in it
      if (chords || !best) best = reading;
      // a few unsure bars are for the player to check; more than that, or a chord that can't be read, is worth a second look
      if (chords && !unreadableBars(reading.bars).length && res.parsed_output!.unsure.length <= UNSURE_BARS_OK) break;
    }
    if (!best) throw new ReadError("The reader couldn't make sense of that page. Type the chords in, or try a sharper photo.", 502);
    if (!best.bars.some(Boolean)) throw new ReadError("No chord symbols found on that page.", 422);
    return best;
  } catch (err) {
    if (err instanceof ReadError) throw err;
    if (err instanceof Anthropic.AuthenticationError) throw new ReadError("Anthropic rejected the API key. Check ANTHROPIC_API_KEY in apps/api/.env.", 401);
    if (err instanceof Anthropic.RateLimitError) throw new ReadError("The chord reader is busy. Wait a moment and try again.", 429);
    if (err instanceof Anthropic.APIError) throw new ReadError(`The chord reader failed (Anthropic API error ${err.status ?? ""}).`, 502);
    if (err instanceof Error && /api ?key|auth/i.test(err.message)) {
      throw new ReadError("No Anthropic credentials found. Put ANTHROPIC_API_KEY in apps/api/.env and restart the API.", 503);
    }
    throw err;
  }
}
