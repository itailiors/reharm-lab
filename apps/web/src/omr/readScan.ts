import type { ReadMessage } from "./omr.worker";

/**
 * Read the notes off a picture of a page, on this device: a worker loads the reader (downloaded once,
 * then cached) and returns MusicXML. The worker is ended afterwards so an iPad gets its memory back.
 * `signal` stops a read early.
 */
export function readScan(image: ImageData, keyFifths: number, onProgress: (stage: string, ratio: number) => void, signal?: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./omr.worker.ts", import.meta.url), { type: "module" });
    const end = () => (worker.terminate(), signal?.removeEventListener("abort", onAbort));
    const onAbort = () => (end(), reject(new DOMException("Stopped", "AbortError")));
    if (signal?.aborted) return onAbort();
    signal?.addEventListener("abort", onAbort);
    worker.onmessage = (e: MessageEvent<ReadMessage>) => {
      const m = e.data;
      if (m.type === "progress") onProgress(m.stage, m.ratio);
      else if (m.type === "done") (end(), resolve(m.musicXml));
      else (end(), reject(new Error(m.message)));
    };
    worker.onerror = () => (end(), reject(new Error("The music reader couldn't start on this browser.")));
    const rgba = new Uint8ClampedArray(image.data); // a copy: the picture stays usable here, the copy is handed over
    worker.postMessage({ rgba, width: image.width, height: image.height, keyFifths }, [rgba.buffer]);
  });
}
