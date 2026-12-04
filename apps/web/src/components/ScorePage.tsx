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

const btn =
  "tap-lg cursor-pointer rounded-full border-2 border-ink px-3 font-marker text-sm hover:bg-paper-shade disabled:cursor-default disabled:border-ink-faint disabled:text-ink-faint disabled:hover:bg-transparent";

export function ScorePage({ source, onClose }: { source: PageSource; onClose: () => void }) {
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [turn, setTurn] = useState(0); // quarter turns clockwise
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(source.kind === "pdf");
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
    const cssWidth = Math.max(240, width) * zoom;
    const scale = Math.min((cssWidth / w) * Math.min(window.devicePixelRatio || 1, 2), Math.sqrt(MAX_PIXELS / (w * h)), 1);
    const c = canvas.current;
    c.width = Math.max(1, Math.floor(w * scale));
    c.height = Math.max(1, Math.floor(h * scale));
    c.style.width = `${cssWidth}px`;
    c.style.height = `${(cssWidth * h) / w}px`;
    const g = c.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.translate(c.width / 2, c.height / 2);
    g.rotate((turn * Math.PI) / 2);
    g.scale(scale, scale);
    g.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  }, [img, zoom, turn, width]);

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
        const cssWidth = Math.max(240, width) * zoom;
        let scale = (cssWidth / base.width) * Math.min(window.devicePixelRatio || 1, 2);
        scale = Math.min(scale, Math.sqrt(MAX_PIXELS / (base.width * base.height)));
        const viewport = p.getViewport({ scale, rotation: (p.rotate + turn * 90) % 360 });
        const c = canvas.current!;
        c.width = Math.floor(viewport.width);
        c.height = Math.floor(viewport.height);
        c.style.width = `${cssWidth}px`;
        c.style.height = `${(cssWidth * viewport.height) / viewport.width}px`;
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
  }, [doc, page, zoom, turn, width]);

  const pages = doc?.numPages ?? 1;
  const go = (n: number) => setPage(Math.min(pages, Math.max(1, Math.round(n) || 1)));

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
        <button type="button" className={`${btn} ml-auto`} onClick={onClose}>
          Close page
        </button>
      </div>
      <p className="font-hand text-xs text-ink-faint">{source.name}: stays on this device. Zoom in on the tune you want, then copy the melody into the boxes below.</p>
      {error && (
        <p role="alert" className="text-sm" style={{ color: "var(--color-wash-brick)" }}>
          {error}
        </p>
      )}
      <div ref={box} className="max-h-[70dvh] overflow-auto rounded-lg border-2 border-ink bg-white lg:max-h-[calc(100dvh-8rem)]" tabIndex={0} aria-label="Page image">
        <canvas ref={canvas} role="img" aria-label={source.kind === "pdf" ? `Page ${page} of ${source.name}` : `Photo ${source.name}`} className="block" />
        {busy && !error && <p className="p-3 font-hand text-sm text-ink-soft">Loading…</p>}
      </div>
    </section>
  );
}
