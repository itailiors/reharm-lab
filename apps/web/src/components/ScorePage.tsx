import { useEffect, useRef, useState } from "react";

/*
 * A page of music to copy the melody from: one page of a PDF (a Real Book scan, an export) or a
 * photo, shown large beside the entry boxes. Nothing is read from it and nothing leaves the device:
 * it is the player's own copy, on screen. pdf.js loads only when a PDF is opened, and renders one
 * page at a time (a 500-page book is never held as pictures).
 */

export interface PageSource {
  kind: "pdf" | "image";
  name: string;
  /** Kept as the File itself: read by URL, never copied into memory. */
  file: File;
}

// Safari stops drawing a canvas past ~16.7M pixels, so a page is rendered under this
const MAX_PIXELS = 12_000_000;

type Opened = Awaited<ReturnType<typeof openPdf>>;
type PdfDoc = Opened["doc"];
async function openPdf(url: string) {
  // the legacy build runs on the older Safari an iPad may still have
  const [pdfjs, worker] = await Promise.all([import("pdfjs-dist/legacy/build/pdf.mjs"), import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  // by URL, so pdf.js reads the file in ranges and a 100 MB book is never copied into memory
  const task = pdfjs.getDocument({ url });
  return { task, doc: await task.promise };
}

/** A frame on the page, as fractions of it as shown (so it survives any zoom or window width). */
interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}
// remembered per file, page and turn, on this device only (name + size stands in for the file: it is never read whole)
const cropKey = (s: PageSource, page: number, turn: number) => `reharm.pageCrop:${s.name}:${s.file.size}:${page}:${turn}`;
function loadCrop(key: string): Crop | null {
  try {
    const c = JSON.parse(localStorage.getItem(key) ?? "null") as Crop | null;
    return c && [c.x, c.y, c.w, c.h].every(Number.isFinite) && c.w > 0 && c.h > 0 ? c : null;
  } catch {
    return null;
  }
}
function saveCrop(key: string, c: Crop | null) {
  try {
    if (c) localStorage.setItem(key, JSON.stringify(c));
    else localStorage.removeItem(key);
  } catch {
    /* storage full or blocked: the frame just isn't remembered */
  }
}

const btn =
  "tap-lg cursor-pointer rounded-full border-2 border-ink px-3 font-marker text-sm hover:bg-paper-shade disabled:cursor-default disabled:border-ink-faint disabled:text-ink-faint disabled:hover:bg-transparent";

// the reader sees the framed part this many pixels wide: sharper than a phone photo, not so big a tablet runs out of memory
const READ_WIDTH = 1800;

interface ScorePageProps {
  source: PageSource;
  onClose: () => void;
  /** When given, the page can be read for notes on this device; `keyFifths` is the tune's key (MusicXML fifths). */
  onRead?: (musicXml: string, name: string) => void;
  keyFifths?: number;
  /** What the player is copying off the page, for the line under the buttons. */
  copy?: string;
  /** Where the page goes, for the same line. */
  stays?: string;
}

export function ScorePage({ source, onClose, onRead, keyFifths = 0, copy = "melody into the boxes below", stays = "stays on this device" }: ScorePageProps) {
  const [reading, setReading] = useState<{ stage: string; ratio: number } | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const stop = useRef<AbortController | null>(null);
  useEffect(() => () => stop.current?.abort(), []);
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [turn, setTurn] = useState(0); // quarter turns clockwise
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(source.kind === "pdf");
  // a frame round one staff system: shown alone, large, so the notes sit beside the entry boxes
  const [crop, setCrop] = useState<Crop | null>(null);
  const [framing, setFraming] = useState(false);
  const [drag, setDrag] = useState<{ x0: number; y0: number; box: Crop } | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const key = cropKey(source, page, turn);
  useEffect(() => {
    setCrop(loadCrop(key));
    setFraming(false);
  }, [key]);
  const [ratio, setRatio] = useState(1.3); // the page's height over its width, as drawn
  const view = crop && !framing ? crop : null;
  const fit = view ? 1 / view.w : 1; // the page is drawn this much wider so the frame fills the box
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // the box's width, kept current (an iPad turned sideways re-fits the page)
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    setWidth(Math.round(el.clientWidth));
    const ro = new ResizeObserver(() => setWidth(Math.round(el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // a render on the canvas must finish (or finish cancelling) before the next one starts on it
  const drawing = useRef<Promise<unknown>>(Promise.resolve());

  // a photo is decoded once, then drawn on the same canvas as a PDF page (so it can turn, and stays under Safari's canvas limit)
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (source.kind !== "image") return;
    let live = true;
    const url = URL.createObjectURL(source.file);
    const el = new Image();
    el.onload = () => live && (setImg(el), setBusy(false));
    el.onerror = () => live && (setBusy(false), setError("This browser can't show that picture. Try a JPEG or PNG."));
    el.src = url;
    setBusy(true);
    setError(null);
    return () => {
      live = false;
      URL.revokeObjectURL(url);
      setImg(null);
    };
  }, [source]);

  useEffect(() => {
    if (!img || !canvas.current || width === 0) return;
    const quarter = turn % 2 === 1;
    const [w, h] = quarter ? [img.naturalHeight, img.naturalWidth] : [img.naturalWidth, img.naturalHeight];
    const cssWidth = Math.max(240, width) * zoom * fit;
    const scale = Math.min((cssWidth / w) * Math.min(window.devicePixelRatio || 1, 2), Math.sqrt(MAX_PIXELS / (w * h)), 1);
    const c = canvas.current;
    c.width = Math.max(1, Math.floor(w * scale));
    c.height = Math.max(1, Math.floor(h * scale));
    c.style.width = `${cssWidth}px`;
    c.style.height = `${(cssWidth * h) / w}px`;
    setRatio(h / w);
    const g = c.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.translate(c.width / 2, c.height / 2);
    g.rotate((turn * Math.PI) / 2);
    g.scale(scale, scale);
    g.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  }, [img, zoom, turn, width, fit]);

  useEffect(() => {
    if (source.kind !== "pdf") return;
    let live = true;
    let opened: Opened | null = null;
    const url = URL.createObjectURL(source.file);
    setBusy(true);
    setError(null);
    openPdf(url).then(
      (d) => {
        if (!live) return void d.task.destroy();
        opened = d;
        setDoc(d.doc);
        setPage(1);
        setBusy(false);
      },
      (e: unknown) => {
        if (!live) return;
        setBusy(false);
        setError((e as { name?: string })?.name === "PasswordException" ? "That PDF is password-protected." : "Couldn't open that PDF.");
      },
    );
    return () => {
      live = false;
      void opened?.task.destroy();
      URL.revokeObjectURL(url);
      setDoc(null);
    };
  }, [source]);

  // one page at a time, drawn to fit the width of the box at the chosen zoom
  useEffect(() => {
    if (!doc || !canvas.current || width === 0) return;
    let live = true;
    let task: { cancel(): void; promise: Promise<unknown> } | null = null;
    setBusy(true);
    void (async () => {
      try {
        const p = await doc.getPage(page);
        await drawing.current; // the previous render has let go of the canvas
        if (!live) return;
        setError(null);
        const base = p.getViewport({ scale: 1, rotation: (p.rotate + turn * 90) % 360 });
        const cssWidth = Math.max(240, width) * zoom * fit;
        let scale = (cssWidth / base.width) * Math.min(window.devicePixelRatio || 1, 2);
        scale = Math.min(scale, Math.sqrt(MAX_PIXELS / (base.width * base.height)));
        const viewport = p.getViewport({ scale, rotation: (p.rotate + turn * 90) % 360 });
        const c = canvas.current!;
        c.width = Math.floor(viewport.width);
        c.height = Math.floor(viewport.height);
        c.style.width = `${cssWidth}px`;
        c.style.height = `${(cssWidth * viewport.height) / viewport.width}px`;
        setRatio(viewport.height / viewport.width);
        task = p.render({ canvasContext: c.getContext("2d")!, canvas: c, viewport });
        drawing.current = task.promise.catch(() => {});
        await task.promise;
        if (live) setBusy(false);
      } catch (e) {
        if (live && (e as { name?: string })?.name !== "RenderingCancelledException") {
          setBusy(false);
          setError("Couldn't draw that page.");
        }
      }
    })();
    return () => {
      live = false;
      task?.cancel();
    };
  }, [doc, page, zoom, turn, width, fit]);

  const pages = doc?.numPages ?? 1;
  const go = (n: number) => setPage(Math.min(pages, Math.max(1, Math.round(n) || 1)));

  // ── framing: drag a rectangle on the page ──
  const at = (e: React.PointerEvent) => {
    const r = sheet.current!.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
  };
  const rectOf = (x0: number, y0: number, x1: number, y1: number): Crop => ({ x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) });
  const endDrag = () => {
    if (!drag) return;
    const c = drag.box.w > 0.02 && drag.box.h > 0.01 ? drag.box : crop; // a stray tap keeps the old frame
    setDrag(null);
    setCrop(c);
    saveCrop(key, c);
    if (c === drag.box) setFraming(false);
  };
  const shown = drag?.box ?? (framing ? crop : null);

  /** The framed part (or the whole page) as pixels for the music reader, drawn fresh at a size it reads well. */
  const capture = async (): Promise<ImageData> => {
    const part = crop ?? { x: 0, y: 0, w: 1, h: 1 };
    const work = document.createElement("canvas");
    const g = work.getContext("2d", { willReadFrequently: true })!;
    g.fillStyle = "#fff";
    if (source.kind === "image") {
      if (!img) throw new Error("The picture isn't ready yet.");
      const quarter = turn % 2 === 1;
      const [w, h] = quarter ? [img.naturalHeight, img.naturalWidth] : [img.naturalWidth, img.naturalHeight];
      // a small scan reads best doubled (tripled was worse in tests), a big photo as it is, a huge one scaled down
      const regionW = w * part.w;
      const s = Math.min(regionW < 1000 ? 2 : regionW < 2400 ? 1 : 2400 / regionW, Math.sqrt(MAX_PIXELS / (w * h)));
      work.width = Math.max(1, Math.floor(w * s));
      work.height = Math.max(1, Math.floor(h * s));
      g.fillRect(0, 0, work.width, work.height);
      g.translate(work.width / 2, work.height / 2);
      g.rotate((turn * Math.PI) / 2);
      g.scale(s, s);
      g.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    } else {
      if (!doc) throw new Error("The page isn't ready yet.");
      const p = await doc.getPage(page);
      const rotation = (p.rotate + turn * 90) % 360;
      const base = p.getViewport({ scale: 1, rotation });
      const s = Math.min(READ_WIDTH / (base.width * part.w), Math.sqrt(MAX_PIXELS / (base.width * base.height)));
      const viewport = p.getViewport({ scale: s, rotation });
      work.width = Math.floor(viewport.width);
      work.height = Math.floor(viewport.height);
      g.fillRect(0, 0, work.width, work.height);
      await p.render({ canvasContext: g, canvas: work, viewport }).promise;
    }
    const x = Math.floor(part.x * work.width);
    const y = Math.floor(part.y * work.height);
    const out = g.getImageData(x, y, Math.max(1, Math.min(work.width - x, Math.ceil(part.w * work.width))), Math.max(1, Math.min(work.height - y, Math.ceil(part.h * work.height))));
    work.width = work.height = 0; // let the memory go now
    return out;
  };
  const readNotes = async () => {
    if (!onRead || reading) return;
    setReadError(null);
    setReading({ stage: "drawing the page", ratio: 0 });
    const ctl = new AbortController();
    stop.current = ctl;
    try {
      const image = await capture();
      const { readScan } = await import("../omr/readScan"); // the reader's code loads only now
      const xml = await readScan(image, keyFifths, (stage, ratio) => setReading({ stage, ratio }), ctl.signal);
      onRead(xml, source.name);
    } catch (e) {
      if ((e as { name?: string })?.name !== "AbortError") setReadError(e instanceof Error ? e.message : "Couldn't read that page.");
    } finally {
      stop.current = null;
      setReading(null);
    }
  };

  return (
    <section aria-label="The page to copy from" data-score-page className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {source.kind === "pdf" && doc && (
          <>
            <button type="button" className={btn} disabled={page <= 1} onClick={() => go(page - 1)} aria-label="Previous page">
              ‹
            </button>
            <label className="flex items-center gap-1 font-marker text-sm">
              Page
              <input
                type="number"
                min={1}
                max={pages}
                value={page}
                onChange={(e) => go(Number(e.target.value))}
                aria-label="Page number"
                className="w-16 rounded border-2 border-ink bg-paper-light px-1 py-0.5 text-center font-hand"
              />
              of {pages}
            </label>
            <button type="button" className={btn} disabled={page >= pages} onClick={() => go(page + 1)} aria-label="Next page">
              ›
            </button>
            <span className="mx-1 text-ink-faint" aria-hidden>
              |
            </span>
          </>
        )}
        <button type="button" className={btn} disabled={zoom <= 0.5} onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))} aria-label="Zoom out">
          −
        </button>
        <span className="min-w-10 text-center font-hand text-sm" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <button type="button" className={btn} disabled={zoom >= 3} onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} aria-label="Zoom in">
          +
        </button>
        <button type="button" className={btn} onClick={() => setTurn((t) => (t + 1) % 4)} title="Turn the page a quarter">
          ⟳ turn
        </button>
        <button
          type="button"
          data-crop-toggle
          className={btn}
          aria-pressed={framing}
          onClick={() => setFraming((f) => !f)}
          title="Drag a frame round one line of music, and only that line is shown"
        >
          {framing ? "Cancel frame" : crop ? "▭ Redo frame" : "▭ Frame a line"}
        </button>
        {crop && !framing && (
          <button
            type="button"
            data-crop-clear
            className={btn}
            onClick={() => {
              setCrop(null);
              saveCrop(key, null);
            }}
          >
            Whole page
          </button>
        )}
        {onRead && (
          <button type="button" data-read-notes className={`${btn} bg-ink text-paper-light hover:bg-ink`} disabled={!!reading || busy || framing} onClick={() => void readNotes()} title="Read the notes off this page, on this device, into the boxes">
            🎼 Read the notes
          </button>
        )}
        <button type="button" className={`${btn} ml-auto`} onClick={onClose}>
          Close page
        </button>
      </div>
      {reading && (
        <p role="status" className="flex items-center gap-2 font-hand text-sm text-ink-soft">
          <span>
            Reading: {reading.stage} ({Math.round(reading.ratio * 100)}%)
          </span>
          <button type="button" className={btn} onClick={() => stop.current?.abort()}>
            Stop
          </button>
        </p>
      )}
      {readError && (
        <p role="alert" className="text-sm" style={{ color: "var(--color-wash-brick)" }}>
          {readError}
        </p>
      )}
      <p className="font-hand text-xs text-ink-faint">{source.name}: {stays}. Zoom in on the tune you want, then copy the {copy}.</p>
      {error && (
        <p role="alert" className="text-sm" style={{ color: "var(--color-wash-brick)" }}>
          {error}
        </p>
      )}
      <div ref={box} className="max-h-[70dvh] overflow-auto rounded-lg border-2 border-ink bg-white lg:max-h-[calc(100dvh-8rem)]" tabIndex={0} aria-label="Page image">
        <div
          style={view ? { overflow: "hidden", width: Math.max(240, width) * zoom, height: Math.max(240, width) * zoom * ratio * (view.h / view.w) } : undefined}
          data-crop-view={view ? "" : undefined}
        >
          <div
            ref={sheet}
            className="relative w-fit"
            style={view ? { transform: `translate(${-view.x * 100}%, ${-view.y * 100}%)` } : undefined}
          >
            <canvas ref={canvas} role="img" aria-label={source.kind === "pdf" ? `Page ${page} of ${source.name}` : `Photo ${source.name}`} className="block max-w-none" />
            {framing && (
              <div
                data-crop-overlay
                className="absolute inset-0 cursor-crosshair touch-none"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const p = at(e);
                  setDrag({ x0: p.x, y0: p.y, box: { ...p, w: 0, h: 0 } });
                }}
                onPointerMove={(e) => {
                  if (!drag) return;
                  const p = at(e);
                  setDrag({ ...drag, box: rectOf(drag.x0, drag.y0, p.x, p.y) });
                }}
                onPointerUp={endDrag}
                onPointerCancel={() => setDrag(null)}
              >
                {shown && (
                  <div
                    className="absolute border-2 border-dashed border-ink bg-wash-mustard/25"
                    style={{ left: `${shown.x * 100}%`, top: `${shown.y * 100}%`, width: `${shown.w * 100}%`, height: `${shown.h * 100}%` }}
                  />
                )}
              </div>
            )}
          </div>
        </div>
        {busy && !error && <p className="p-3 font-hand text-sm text-ink-soft">Loading…</p>}
      </div>
    </section>
  );
}
