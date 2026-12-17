import { prettyNote, readTypedChanges, type TypedChart } from "@reharm/theory-core";
import { useEffect, useMemo, useRef, useState } from "react";
import { pen } from "../../design/tokens";
import { canReadCharts, readChart } from "../../library/api";
import { pageText, whereBars } from "../../library/pageText";
import { pageKindOf } from "../../melody/melodyFile";
import { ScorePage, type PageSource } from "../ScorePage";

interface Props {
  /** Save the chart and put it on the stand. Rejects with a readable message. */
  onSubmit: (chart: TypedChart) => Promise<void>;
  onCancel: () => void;
  /** A page picked before the box opened ("Bring a tune"): opened (and read) straight away. */
  initialPage?: File;
}

const HOW = "Put | between bars and a space between chords in a bar. / holds a beat, % repeats a bar.";

/**
 * Type the changes yourself (Duet backlog item 9): for anyone without iReal Pro. The line under the
 * box reads the chart as you type ("8 bars in A minor"), or names the bar it can't read.
 *
 * Or copy them off your own lead sheet: the photo or PDF opens beside the box, and where a chord
 * reader is on (`canReadCharts`) a vision model fills the box for the player to check against the
 * page, starting with the bars it wasn't sure of.
 */
export function TypeChanges({ onSubmit, onCancel, initialPage }: Props) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [page, setPage] = useState<PageSource | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  /** What the reader said about the page it read: bars to check first, and its notes. */
  const [scan, setScan] = useState<{ unsure: number[]; notes: string[] } | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => titleRef.current?.focus(), []);

  const openPage = async (f: File | undefined) => {
    if (!f) return;
    const kind = pageKindOf(new Uint8Array(await f.slice(0, 16).arrayBuffer()));
    setScan(null);
    if (!kind) {
      setScanError("That isn't a PDF or a picture.");
      return;
    }
    setScanError(null);
    setPage({ kind, name: f.name, file: f });
    if (!canReadCharts) return;
    if (text.trim() && !window.confirm("Replace the chords you typed with what the reader finds on this page?")) return;
    setScanning(true);
    try {
      const r = await readChart(f);
      setText(pageText(r));
      if (r.title) setTitle((t) => t.trim() || r.title.slice(0, 80));
      setScan({ unsure: r.unsure, notes: r.notes });
      setFailed(null);
    } catch (e) {
      setScanError(e instanceof Error ? e.message : String(e));
    } finally {
      setScanning(false);
    }
  };

  // a page picked on "Bring a tune" opens once (StrictMode runs effects twice in dev); a later pick
  // while the box is open goes through openPage too, which asks before replacing typed chords
  const openedPage = useRef<File | null>(null);
  useEffect(() => {
    if (!initialPage || openedPage.current === initialPage) return;
    openedPage.current = initialPage;
    void openPage(initialPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only for a newly picked page
  }, [initialPage]);

  const reading = useMemo(() => {
    if (!text.trim()) return null;
    try {
      const r = readTypedChanges(text);
      const meter = r.meter[0] === 4 && r.meter[1] === 4 ? "" : ` of ${r.meter.join("/")}`;
      return { ok: true as const, line: `${r.bars} bar${r.bars === 1 ? "" : "s"}${meter} in ${prettyNote(r.key.tonic)} ${r.key.mode}` };
    } catch (e) {
      return { ok: false as const, line: e instanceof Error ? e.message : String(e) };
    }
  }, [text]);
  const ready = !!title.trim() && reading?.ok === true && !busy;

  const submit = async () => {
    if (!ready) return;
    setBusy(true);
    setFailed(null);
    try {
      await onSubmit({ title: title.trim(), text });
    } catch (e) {
      setFailed(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const field =
    "w-full rounded-md border-2 border-dashed border-ink-soft bg-paper-light p-2 text-ink placeholder:font-hand placeholder:text-ink-faint focus:border-solid focus:border-ink";

  const forgetPage = () => {
    setPage(null);
    setScan(null);
    setScanError(null);
  };

  return (
    <div className={page ? "mt-4 grid gap-4 lg:grid-cols-2" : "mt-4"}>
    {page && (
      <div className="min-w-0 lg:self-start">
        <ScorePage source={page} onClose={forgetPage} copy="chords into the box" stays={canReadCharts ? "read once by the chord reader, kept nowhere" : undefined} />
      </div>
    )}
    <form
      data-type-changes
      aria-labelledby="type-changes-h"
      className="min-w-0 max-w-[640px] space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <h3 id="type-changes-h" className="font-hand text-sm text-ink-soft">
        Type the changes
      </h3>
      <input
        ref={titleRef}
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          setFailed(null);
        }}
        aria-label="Tune title"
        placeholder="Title"
        maxLength={80}
        className={`${field} font-marker text-lg`}
      />
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setFailed(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void submit();
        }}
        aria-label="Chords"
        aria-describedby="type-changes-reading"
        rows={Math.min(12, Math.max(4, text.split("\n").length))}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        placeholder="Am7 | Dm7 | G7 | Cmaj7 C7 |"
        className={`${field} resize-y font-mono text-sm leading-relaxed`}
      />
      <p id="type-changes-reading" data-type-reading={reading ? (reading.ok ? "ok" : "bad") : "empty"} aria-live="polite" className="font-hand text-sm" style={reading && !reading.ok ? { color: pen.red } : undefined}>
        {reading ? reading.line : <span className="text-ink-soft">{HOW}</span>}
      </p>
      {scan && (
        <div role="status" data-page-check className="space-y-1 text-sm">
          <p className="font-marker" style={scan.unsure.length ? { color: pen.red } : undefined}>
            {scan.unsure.length ? `Check ${whereBars(scan.unsure)} against the page first: the reader wasn't sure.` : "Check every bar against the page before you open it."}
          </p>
          {scan.notes.slice(0, 2).map((n) => (
            <p key={n} className="text-ink-soft">
              {n}
            </p>
          ))}
          {scan.notes.length > 2 && (
            <details className="text-ink-soft">
              <summary className="cursor-pointer font-marker">{scan.notes.length - 2} more from the reader</summary>
              {scan.notes.slice(2).map((n) => (
                <p key={n} className="mt-1">
                  {n}
                </p>
              ))}
            </details>
          )}
        </div>
      )}
      <div className="space-y-1">
        <button
          type="button"
          data-open-page
          disabled={scanning}
          onClick={() => fileRef.current?.click()}
          className="tap-lg cursor-pointer rounded-full border-2 border-ink px-3 font-marker text-sm hover:bg-paper-shade disabled:cursor-wait disabled:opacity-60"
        >
          {scanning ? "Reading the chords…" : canReadCharts ? "📷 Read them off a photo or PDF" : "📂 Copy them from a photo or PDF"}
        </button>
        <input
          ref={fileRef}
          type="file"
          hidden
          accept="image/*,application/pdf"
          onChange={(e) => {
            void openPage(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {canReadCharts && <p className="text-xs text-ink-soft">Sends the page to an AI service (Anthropic) to read; Reharm Lab doesn't keep it. It can misread, so check every bar.</p>}
        {scanError && (
          <p role="alert" className="font-marker text-sm" style={{ color: pen.red }}>
            {scanError}
          </p>
        )}
      </div>
      {failed && (
        <p role="alert" className="font-marker" style={{ color: pen.red }}>
          {failed}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!ready}
          className="tap-lg cursor-pointer rounded-full border-2 border-ink bg-ink px-4 font-marker text-paper-light disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Opening…" : "Open it"}
        </button>
        <button type="button" onClick={onCancel} className="cursor-pointer font-marker text-sm text-ink-soft underline decoration-dotted hover:text-ink pointer-coarse:min-h-11">
          Never mind
        </button>
      </div>
    </form>
    </div>
  );
}
