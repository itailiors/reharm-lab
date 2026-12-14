import { chartProblems, chartToIRealUrl, KEYS, newChartUrl, prettyNote } from "@reharm/theory-core";
import { useRef, useState } from "react";
import { pen } from "../../design/tokens";
import { canReadCharts, fetchTunes, importIReal, readChart } from "../../library/api";
import { pageKindOf } from "../../melody/melodyFile";
import { ScorePage, type PageSource } from "../ScorePage";

/*
 * A chart from your own lead sheet: the page on one side, one box per bar on the other. The player
 * types the chords, or asks the API to read them (a vision model; library mode only) and checks the
 * bars it fills, starting with the ones it marks unsure. The chords go through the iReal importer, so
 * the tune behaves like any other imported one.
 */

interface Props {
  onCancel: () => void;
  /** The tune is in the library: put it on the stand. */
  onImported: (id: string) => Promise<void>;
}

const field = "w-full rounded-md border-2 border-ink-soft bg-paper-light px-2 py-1 font-hand text-ink focus:border-ink";
const pill = "tap-lg cursor-pointer rounded-full border-2 border-ink px-4 font-marker disabled:cursor-not-allowed disabled:opacity-50";

export function LeadSheetImport({ onCancel, onImported }: Props) {
  const [page, setPage] = useState<PageSource | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [tonic, setTonic] = useState<string>("C");
  const [minor, setMinor] = useState(false);
  const [bars, setBars] = useState<string[]>(() => Array<string>(16).fill(""));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  /** Bars the reader wasn't sure of, until the player edits them. */
  const [unsure, setUnsure] = useState<Set<number>>(() => new Set());
  const [readNotes, setReadNotes] = useState<string[]>([]);
  const file = useRef<HTMLInputElement>(null);

  /** The flags and notes belong to the page that was read: drop them when it changes. */
  const forgetReading = () => {
    setReadError(null);
    setUnsure(new Set());
    setReadNotes([]);
  };

  const readPage = async () => {
    if (!page || reading) return;
    if (bars.some(Boolean) && !window.confirm("Replace the chords you typed with what the reader finds?")) return;
    setReading(true);
    setReadError(null);
    try {
      const r = await readChart(page.file);
      setBars([...r.bars, ...Array<string>((4 - (r.bars.length % 4)) % 4).fill("")]);
      if (r.title && !title.trim()) setTitle(r.title.slice(0, 50));
      setTonic(r.tonic);
      setMinor(r.minor);
      setUnsure(new Set(r.unsure));
      setReadNotes(r.notes);
    } catch (e) {
      setReadError(e instanceof Error ? e.message : String(e));
    } finally {
      setReading(false);
    }
  };

  const problems = chartProblems(bars);
  const chart = { title, key: `${tonic}${minor ? "-" : ""}`, bars };
  const ready = !!chartToIRealUrl(chart) && !!title.trim();

  const leave = () => {
    if ((!title && bars.every((c) => !c)) || window.confirm("Throw away the chords you typed?")) onCancel();
  };

  const choose = async (f: File | undefined) => {
    if (!f) return;
    const kind = pageKindOf(new Uint8Array(await f.slice(0, 16).arrayBuffer()));
    setFileError(kind ? null : "That isn't a PDF or a picture.");
    if (kind) {
      setPage({ kind, name: f.name, file: f });
      forgetReading();
    }
  };

  const submit = async () => {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      const url = newChartUrl(chart, new Set((await fetchTunes()).map((t) => t.id)));
      const { imported } = await importIReal(url!);
      await onImported(imported[0].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-paper p-3 md:p-6" role="dialog" aria-modal="true" aria-labelledby="leadsheet-h" data-lead-sheet>
      <div className="mx-auto max-w-[1200px] space-y-4">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 id="leadsheet-h" className="ink-wobble font-marker text-3xl font-bold uppercase">
              Your lead sheet
            </h2>
            <p className="text-sm text-ink-soft">Open a photo or PDF, copy its chords bar by bar, and get it reharmonized. The page stays on this device unless you ask the app to read it for you.</p>
          </div>
          <button type="button" onClick={leave} className={pill}>
            Back
          </button>
        </header>

        <div className={page ? "grid gap-4 lg:grid-cols-2" : "space-y-4"}>
          <div className="min-w-0 space-y-2 lg:self-start">
            {page ? (
              <ScorePage
                source={page}
                onClose={() => {
                  setPage(null);
                  forgetReading();
                }} copy="chords into the boxes" stays={canReadCharts ? "stays on this device until you ask for it to be read" : undefined} />
            ) : (
              <button type="button" data-choose-page onClick={() => file.current?.click()} className={`${pill} bg-ink text-paper-light`}>
                📂 Open a photo or PDF
              </button>
            )}
            <input ref={file} type="file" hidden accept="image/*,application/pdf" onChange={(e) => void choose(e.target.files?.[0])} />
            {page && canReadCharts && (
              <div className="space-y-1">
                <button type="button" data-read-chords onClick={() => void readPage()} disabled={reading} className={`${pill} bg-ink text-paper-light`}>
                  {reading ? "Reading the chords…" : "✨ Read the chords for me"}
                </button>
                <p className="text-xs text-ink-soft">
                  Sends this page to an AI service (Anthropic) to read; Reharm Lab doesn't store it. It can misread, so check every bar against the page.
                </p>
                {readError && (
                  <p role="alert" className="font-marker" style={{ color: pen.red }}>
                    {readError}
                  </p>
                )}
              </div>
            )}
            {fileError && (
              <p role="alert" className="font-marker" style={{ color: pen.red }}>
                {fileError}
              </p>
            )}
          </div>

          <form
            className="min-w-0 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-40 flex-1 font-marker text-sm">
                Title
                <input value={title} onChange={(e) => setTitle(e.target.value)} className={field} placeholder="Tune name" maxLength={50} />
              </label>
              <label className="font-marker text-sm">
                Key
                <select value={tonic} onChange={(e) => setTonic(e.target.value)} className={field}>
                  {KEYS.map((k) => (
                    <option key={k} value={k}>
                      {prettyNote(k)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-1 py-1 font-marker text-sm">
                <input type="checkbox" checked={minor} onChange={(e) => setMinor(e.target.checked)} /> minor
              </label>
            </div>

            <p className="text-sm text-ink-soft">
              4/4 only for now. One box per bar, two chords with a space: <b>Dm7 G7</b>. Leave a box empty while a chord is still ringing; in the last bar type <b>%</b> instead. Type repeats and endings out in the order you play them.
            </p>
            {(unsure.size > 0 || readNotes.length > 0) && (
              <div role="status" className="space-y-1 text-sm">
                {unsure.size > 0 && (
                  <p className="font-marker" style={{ color: pen.red }}>
                    Check bar{unsure.size > 1 ? "s" : ""} {[...unsure].sort((a, b) => a - b).join(", ")} against the page: the reader wasn't sure.
                  </p>
                )}
                {readNotes.map((n) => (
                  <p key={n} className="text-ink-soft">
                    {n}
                  </p>
                ))}
              </div>
            )}
            <ol className="grid grid-cols-2 gap-x-2 gap-y-1 sm:grid-cols-4">
              {bars.map((cell, i) => (
                <li key={i} className="flex items-center gap-1">
                  <span className="w-5 shrink-0 text-right font-hand text-xs text-ink-faint">{i + 1}</span>
                  <input
                    value={cell}
                    onChange={(e) => {
                      setBars((b) => b.map((c, j) => (j === i ? e.target.value : c)));
                      if (unsure.has(i + 1)) setUnsure((u) => new Set([...u].filter((n) => n !== i + 1)));
                    }}
                    aria-label={`Bar ${i + 1}${unsure.has(i + 1) ? ", check this one" : ""}`}
                    aria-invalid={problems.some((p) => p.bar === i + 1)}
                    data-unsure={unsure.has(i + 1) || undefined}
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className={`${field} min-w-0 aria-invalid:border-dashed`}
                    style={unsure.has(i + 1) ? { borderColor: pen.red } : undefined}
                  />
                </li>
              ))}
            </ol>
            <button type="button" className={pill} onClick={() => setBars((b) => [...b, "", "", "", ""])}>
              + 4 bars
            </button>

            {problems.length > 0 && (
              <p role="status" className="font-marker text-sm" style={{ color: pen.red }}>
                Can't read {problems.map((p) => `“${p.text}” (bar ${p.bar})`).join(", ")}.
              </p>
            )}
            {error && (
              <p role="alert" className="font-marker" style={{ color: pen.red }}>
                {error}
              </p>
            )}
            <div>
              <button type="submit" disabled={saving || !ready} className={`${pill} bg-ink text-paper-light`}>
                {saving ? "Reading the chart…" : "Reharmonize it"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
