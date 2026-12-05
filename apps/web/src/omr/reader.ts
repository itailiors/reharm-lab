import ortMjsUrl from "onnxruntime-web/ort-wasm-simd-threaded.mjs?url";
import ortWasmUrl from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { createModels, META_FILE, modelFiles, recognizePage, rgbaToGray, setForcedReading, type Progress } from "./copisteria/index.js";

/*
 * Reads one page of printed music with copista-2m on ONNX Runtime Web (WebAssembly, one thread: a
 * static host can't send the headers threads need). Runs inside the worker. The three networks
 * (about 16 MB) are downloaded once from a pinned Hugging Face commit, each checked against its
 * SHA-256 before it is used or kept, and cached with the Cache API so later reads work offline.
 */

const COMMIT = "049d45cf85545b169392bc4376b7cf0570408f44";
const BASE = `https://huggingface.co/pauldubois98/musicocr-models/resolve/${COMMIT}/`;
const CACHE = `reharm-omr-${COMMIT.slice(0, 8)}`;
const SIZE = "2m";

/** SHA-256 of every file we fetch. A file that doesn't match is refused. */
const SHA256: Record<string, string> = {
  "copista-2m-trunk.onnx": "48963688a5bc542ae2f45e5a3f92a67395980dbf4fe10523aefb2e8ea734489d",
  "copista-2m-verifier.onnx": "2a3ace8af11b134d270fef6f2af902d692ff656db22d6f0c19e40e6fd9b48d2a",
  "copista-evidence.onnx": "37257aacbfab45243fe47fd24d22cee4d0e24e69c78e06e2736fb9e55fcac847",
  "copista-meta.json": "ae34e810a43c7d0833fcb94e8a8cfc2be7d1e82ec4e0bca68a810a659134876b",
};

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function fetchChecked(file: string, onRatio: (r: number) => void): Promise<Uint8Array> {
  const cache = typeof caches === "undefined" ? null : await caches.open(CACHE);
  const url = BASE + file;
  const hit = await cache?.match(url);
  if (hit) return new Uint8Array(await hit.arrayBuffer());
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`Couldn't download the music reader (${res.status}). Check the connection and try again.`);
  const total = Number(res.headers.get("content-length")) || 0;
  const chunks: Uint8Array[] = [];
  let got = 0;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    if (total) onRatio(Math.min(1, got / total));
  }
  const bytes = new Uint8Array(got);
  let at = 0;
  for (const c of chunks) (bytes.set(c, at), (at += c.length));
  if (hex(await crypto.subtle.digest("SHA-256", bytes)) !== SHA256[file]) throw new Error(`The downloaded file ${file} isn't the one expected, so it was not used.`);
  try {
    await cache?.put(url, new Response(bytes));
  } catch {
    /* storage full or a private window: it is just downloaded again next time */
  }
  return bytes;
}

type Ort = typeof import("onnxruntime-web/wasm");
let ort: Ort | null = null;
let ready: Promise<{ models: unknown; meta: unknown }> | null = null;

async function prepare(onProgress: (p: Progress) => void) {
  ort ??= await import("onnxruntime-web/wasm");
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = { wasm: ortWasmUrl, mjs: ortMjsUrl };
  const rt = ort;
  const files = modelFiles(SIZE);
  const keys = Object.keys(files) as (keyof typeof files)[];
  const meta = JSON.parse(new TextDecoder().decode(await fetchChecked(META_FILE, () => {})));
  const sessions: Record<string, unknown> = {};
  for (const [n, k] of keys.entries()) {
    const bytes = await fetchChecked(files[k], (r) => onProgress({ stage: "downloading the music reader (once)", ratio: ((n + r) / keys.length) * 0.3 }));
    onProgress({ stage: "starting the music reader", ratio: ((n + 1) / keys.length) * 0.3 });
    sessions[k] = await rt.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
  }
  return { models: createModels(rt, sessions, meta), meta: { ...meta, detector: meta.detectors[SIZE], size: SIZE } };
}

/**
 * The page's notes as MusicXML, read as treble clef in the key given as MusicXML fifths (-3 = three flats).
 * A fake-book page prints its clef and key on the first line only, and the model guesses the rest.
 */
export async function readPage(image: { rgba: Uint8ClampedArray; width: number; height: number }, keyFifths: number, onProgress: (p: Progress) => void): Promise<string> {
  ready ??= prepare(onProgress).catch((e) => {
    ready = null; // a later try starts again
    throw e;
  });
  const { models, meta } = await ready;
  const data = rgbaToGray(image.rgba, image.width, image.height);
  setForcedReading({ key: keyFifths });
  try {
    const { musicXml } = await recognizePage({ data, width: image.width, height: image.height }, models, meta, {
      onProgress: (p) => onProgress({ stage: p.stage, ratio: 0.3 + p.ratio * 0.7 }),
    });
    // the header key too, so the file can't disagree with the one the notes were spelled in
    return musicXml.replace(/<fifths>-?\d+<\/fifths>/g, `<fifths>${keyFifths}</fifths>`);
  } finally {
    setForcedReading(null);
  }
}
