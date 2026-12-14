import { chartProblems, chartToIRealUrl, KEYS, newChartUrl, prettyNote } from "@reharm/theory-core";
import { useRef, useState } from "react";
import { pen } from "../../design/tokens";
import { fetchTunes, importIReal } from "../../library/api";
import { pageKindOf } from "../../melody/melodyFile";
import { ScorePage, type PageSource } from "../ScorePage";

/*
 * A chart from your own lead sheet: the page on one side, one box per bar on the other. Nothing is
 * read off the page yet (that is the next step, and its result will fill these same boxes for you to
 * check). The chords go through the iReal importer, so the tune behaves like any other imported one.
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
  const file = useRef<HTMLInputElement>(null);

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
    if (kind) setPage({ kind, name: f.name, file: f });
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
            <p className="text-sm text-ink-soft">Open a photo or PDF, copy its chords bar by bar, and get it reharmonized. The page stays on this device.</p>
          </div>
          <button type="button" onClick={leave} className={pill}>
            Back
          </button>
        </header>

        <div className={page ? "grid gap-4 lg:grid-cols-2" : "space-y-4"}>
          <div className="min-w-0 space-y-2 lg:self-start">
            {page ? (
              <ScorePage source={page} onClose={() => setPage(null)} copy="chords into the boxes" />
            ) : (
              <button type="button" data-choose-page onClick={() => file.current?.click()} className={`${pill} bg-ink text-paper-light`}>
                📂 Open a photo or PDF
              </button>
            )}
            <input ref={file} type="file" hidden accept="image/*,application/pdf" onChange={(e) => void choose(e.target.files?.[0])} />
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
            <ol className="grid grid-cols-2 gap-x-2 gap-y-1 sm:grid-cols-4">
              {bars.map((cell, i) => (
                <li key={i} className="flex items-center gap-1">
                  <span className="w-5 shrink-0 text-right font-hand text-xs text-ink-faint">{i + 1}</span>
                  <input
                    value={cell}
                    onChange={(e) => setBars((b) => b.map((c, j) => (j === i ? e.target.value : c)))}
                    aria-label={`Bar ${i + 1}`}
                    aria-invalid={problems.some((p) => p.bar === i + 1)}
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className={`${field} min-w-0 aria-invalid:border-dashed`}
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
