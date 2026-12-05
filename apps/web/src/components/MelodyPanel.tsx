import { formatMelody, formBars, keySignature, parseMelody, prettyNote, spellForKey, withMelody, type NoteEvent, type Tune } from "@reharm/theory-core";
import { useMemo, useRef, useState, type DragEvent } from "react";
import { pageKindOf, readSource, sourceOf, type FileMelody, type MelodySource } from "../melody/melodyFile";
import { useNoteBus } from "../midi/noteBus";
import { tidyScan, type ScanBar } from "../omr/tidyScan";
import { LeadSheet } from "./LeadSheet";
import { ScorePage, type PageSource } from "./ScorePage";
import { toast } from "./Toaster";

/*
 * Adding the melody to a chart. The way in that asks nothing of the player is a file: a MusicXML or
 * MIDI file from a notation app or a site, read on this device (nothing is uploaded), shown on the
 * staff before anything is saved. Playing it in and typing it are underneath, for a tune you know.
 * The text box is the one source of truth: a file fills it, playing appends to it, and the preview
 * and Save both read it, through theory-core's `parseMelody`.
 */

interface Props {
  /** The tune as written, in its own key: a melody is stored there. */
  tune: Tune;
  /** The key the tune is showing in, when it isn't its own: editing waits until it is. */
  shownIn: string | null;
  onHomeKey: () => void;
  onSave: (notes: NoteEvent[]) => Promise<void>;
}

const LENGTHS = [
  { label: "whole", beats: 4 },
  { label: "half", beats: 2 },
  { label: "quarter", beats: 1 },
  { label: "eighth", beats: 0.5 },
  { label: "16th", beats: 0.25 },
] as const;

interface Loaded {
  name: string;
  src: MelodySource;
  part?: number;
  pickup: number;
  intoKey: boolean;
  read: FileMelody;
}

const chip =
  "tap-lg cursor-pointer rounded-full border-2 border-ink px-3 font-marker text-sm hover:bg-paper-shade disabled:cursor-default disabled:border-ink-faint disabled:text-ink-faint disabled:hover:bg-transparent";
const select = "rounded border-2 border-ink bg-paper-light px-1 py-0.5 font-hand";
const noop = () => {};

export function MelodyPanel({ tune, shownIn, onHomeKey, onSave }: Props) {
  const bpb = tune.meter[0];
  const saved = useMemo(() => formatMelody(tune), [tune]);
  const [text, setText] = useState(saved);
  const [stepping, setStepping] = useState(false);
  const [len, setLen] = useState(1);
  const [dotted, setDotted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [page, setPage] = useState<PageSource | null>(null);
  // a melody read off a page by the music reader is a first draft: bars that don't hold the bar length
  // must each be looked at (and confirmed) before it can be saved
  const [scan, setScan] = useState<{ bars: number; flagged: ScanBar[]; confirmed: number[]; pickup: number } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const inHome = !shownIn;

  const parsed = useMemo(() => parseMelody(text, tune), [text, tune]);
  const entered = useMemo(() => withMelody(tune, parsed.notes), [tune, parsed.notes]);
  const dirty = formatMelody({ meter: tune.meter, melody: parsed.notes }) !== saved;
  const bars = formBars(tune);

  // ── a file: read it, show it, and let the player choose a part, a pickup, or the file's own key ──
  const apply = (next: Omit<Loaded, "read">) => {
    try {
      const read = readSource(next.src, tune, { part: next.part, pickupBeats: next.pickup, intoChartKey: next.intoKey });
      setLoaded({ ...next, part: read.part, read });
      setText(formatMelody({ meter: tune.meter, melody: read.notes }));
      setFileError(null);
    } catch (e) {
      setFileError(e instanceof Error ? e.message : "Couldn't read that file.");
    }
  };
  /** The music reader's draft: tidy the bars, then through the same path as any MusicXML file. */
  const onScanRead = async (xml: string, name: string) => {
    const t = tidyScan(xml, bpb, bars);
    if (t.bars.length === 0) return void setFileError("No notes were found on that page. Frame one line of music (▭) and try again.");
    apply({ name: `${name}, read from the page`, src: await sourceOf(new TextEncoder().encode(t.xml)), pickup: 0, intoKey: true });
    setScan({ bars: t.bars.length, flagged: t.flagged, confirmed: [], pickup: t.pickup });
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setScan(null);
    try {
      const kind = pageKindOf(new Uint8Array(await f.slice(0, 16).arrayBuffer()));
      if (kind) {
        // a PDF or a photo isn't read for notes: it sits beside the boxes to copy from (the file itself, never loaded whole)
        setPage({ kind, name: f.name, file: f });
        setFileError(null);
        setLoaded(null);
      } else {
        apply({ name: f.name, src: await sourceOf(new Uint8Array(await f.arrayBuffer())), pickup: 0, intoKey: true });
      }
    } catch (e) {
      setFileError(e instanceof Error ? e.message : "Couldn't read that file.");
    }
    if (file.current) file.current.value = ""; // choosing the same file again should still fire
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    void onFile(e.dataTransfer.files[0]);
  };

  // ── playing it in ──
  const lengthBeats = len * (dotted ? 1.5 : 1);
  /** Add a note or a rest at the cursor; the text is re-laid out in bars when it parses cleanly. */
  const append = (label: string) =>
    setText((prev) => {
      // the closing barline the layout writes is not "skip to the next bar": the cursor is where the last note ends
      const next = `${prev.replace(/\s*\|\s*$/, "")} ${label}:${lengthBeats}`.trim();
      if (parseMelody(prev, tune).errors.length) return next;
      const q = parseMelody(next, tune);
      return formatMelody({ meter: tune.meter, melody: q.notes }, { end: q.end });
    });
  const undo = () =>
    setText((prev) => {
      const p = parseMelody(prev, tune);
      const last = p.notes[p.notes.length - 1];
      if (!last || p.errors.length) return prev;
      const from = (last.at.bar - 1) * bpb + last.at.beat - 1;
      return formatMelody({ meter: tune.meter, melody: p.notes.slice(0, -1) }, { end: from });
    });
  useNoteBus((m) => {
    if (m.type === "on" && m.velocity > 0) append(spellForKey(m.note, tune.key));
  }, stepping && inHome);

  const save = async (notes: NoteEvent[], done: string) => {
    setBusy(true);
    try {
      await onSave(notes);
      setText(formatMelody({ meter: tune.meter, melody: notes }));
      setLoaded(null);
      setScan(null);
      toast(done);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't save the melody.", { tone: "warn" });
    } finally {
      setBusy(false);
    }
  };

  const coverage = entered.melodyCoverage;
  const summary =
    parsed.notes.length === 0
      ? "No notes yet."
      : `${parsed.notes.length} note${parsed.notes.length === 1 ? "" : "s"} · ${
          coverage === "full" ? `every one of the ${bars} bars has melody, so every move is melody-checked` : `part of the ${bars} bars: moves are melody-checked only where it sounds`
        }.`;

  if (!inHome) {
    return (
      <div className="space-y-2 text-sm">
        <p>
          The melody is entered in the tune's own key ({prettyNote(tune.key.tonic)}
          {tune.key.mode === "minor" ? " minor" : ""}). You're viewing it in {prettyNote(shownIn!)}: it follows you into any key once it's saved.
        </p>
        <button type="button" onClick={onHomeKey} className={chip}>
          Go back to {prettyNote(tune.key.tonic)} to edit
        </button>
      </div>
    );
  }

  const read = loaded?.read;
  const unchecked = scan ? scan.flagged.filter((b) => !scan.confirmed.includes(b.bar)) : [];
  const beatsText = (b: number) => `${Number.isInteger(b) ? b : +b.toFixed(2)}`;
  return (
    <div className={page ? "grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : undefined} data-melody-panel>
      {page && (
        <div className="min-w-0 lg:sticky lg:top-2 lg:self-start">
          <ScorePage source={page} onClose={() => setPage(null)} onRead={(xml, name) => void onScanRead(xml, name)} keyFifths={keySignature(tune.key.tonic, tune.key.mode)} />
        </div>
      )}
      <div className="min-w-0 space-y-3">
      {/* 1: a file: the way in that needs no music from the player */}
      <section
        aria-label="Add the melody from a file"
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={`space-y-2 rounded-lg border-2 border-dashed p-3 ${over ? "border-ink bg-wash-mustard/25" : "border-ink-faint"}`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" data-choose-file onClick={() => file.current?.click()} className="tap-lg cursor-pointer rounded-full border-2 border-ink bg-ink px-5 font-marker text-paper-light hover:-rotate-1">
            📂 Choose a melody file
          </button>
          {/* no `accept`: iPad's picker greys out types it doesn't know (.mxl), and the file is identified by its bytes anyway */}
          <input ref={file} type="file" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
          <span className="font-hand text-sm text-ink-soft">{loaded ? loaded.name : "MusicXML (.mxl, .musicxml) or MIDI (.mid): drop one here, or choose it"}</span>
        </div>
        {!loaded && (
          <p className="text-sm text-ink-soft">
            Don't have one? Search the web for “<b>{tune.title} MusicXML</b>”, or export it from a notation app (MuseScore, Sibelius, Finale, Dorico: File → Export → MusicXML). Download it, then choose it here. It's read on this device and never uploaded.
          </p>
        )}
        {!page && (
          <p className="text-sm text-ink-soft">
            Only have a <b>PDF</b> (a fake book, a score) or a <b>photo</b> of the page? Choose that instead: the page opens beside the note boxes. Press <b>🎼 Read the notes</b> to have it read on this device (frame one line with ▭ first for a sharper read; the first use downloads a 16 MB reader), then check every bar. Or copy the melody from it by hand, hearing each note as you go.
          </p>
        )}
        {fileError && (
          <p role="alert" className="text-sm" style={{ color: "var(--color-wash-brick)" }}>
            {fileError}
          </p>
        )}
        {loaded && read && (
          <div className="space-y-1.5 text-sm">
            <div className="flex flex-wrap items-center gap-3">
              {read.parts.length > 1 && (
                <label className="flex items-center gap-1.5 font-marker">
                  {loaded.src.kind === "midi" ? "Track" : "Part"}
                  <select value={read.part} onChange={(e) => apply({ ...loaded, part: Number(e.target.value) })} className={select}>
                    {read.parts.map((p) => (
                      <option key={p.index} value={p.index}>
                        {p.name} ({p.notes} notes)
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {loaded.src.kind === "midi" && (
                <label className="flex items-center gap-1.5 font-marker">
                  Starts with
                  <select value={loaded.pickup} onChange={(e) => apply({ ...loaded, pickup: Number(e.target.value) })} className={select}>
                    <option value={0}>bar 1, beat 1</option>
                    {Array.from({ length: bpb - 1 }, (_, i) => i + 1).map((b) => (
                      <option key={b} value={b}>
                        a {b}-beat pickup
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {loaded.src.kind === "musicxml" && read.transposed !== 0 && (
                <label className="flex cursor-pointer items-center gap-1.5 font-marker">
                  <input type="checkbox" checked={!loaded.intoKey} onChange={(e) => apply({ ...loaded, intoKey: !e.target.checked })} /> keep the file's key
                </label>
              )}
            </div>
            {read.title && <p className="text-ink-soft">“{read.title}”</p>}
            {read.warnings.length > 0 && (
              <ul role="status" className="list-disc space-y-0.5 pl-5 text-ink-soft">
                {read.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* 1b: a melody read off a page is a draft: the bars to look at first */}
      {scan && (
        <section aria-label="Check the read" data-scan-check className="space-y-1.5 rounded-lg border-2 border-ink p-3 text-sm">
          <p className="font-marker">Read from the page: a first draft. Compare every bar with the page before you save.</p>
          {scan.bars !== bars && (
            <p role="status" style={{ color: "var(--color-wash-brick)" }}>
              The reader found {scan.bars} bars and this chart has {bars}, so bars may sit in the wrong place. Find the first wrong bar and fix the text from there.
            </p>
          )}
          {scan.pickup > 0 && <p className="text-ink-soft">A {beatsText(scan.pickup)}-beat pickup before bar 1 was left out: a chart's bar 1 starts on its downbeat.</p>}
          {scan.flagged.length === 0 ? (
            <p className="text-ink-soft">Every bar holds {bpb} beats. That doesn't mean every note is right: still compare against the page.</p>
          ) : (
            <>
              <p className="text-ink-soft">
                These bars don't hold {bpb} beats, so something in them was misread (a missed note, a tie run into the next bar, a wrong length). Fix each in the text, or confirm it as written:
              </p>
              <ul className="space-y-1">
                {scan.flagged.map((b) => {
                  const ok = scan.confirmed.includes(b.bar);
                  return (
                    <li key={b.bar} className="flex flex-wrap items-center gap-2">
                      <span className={ok ? "text-ink-faint line-through" : ""}>
                        Bar {b.bar} holds {beatsText(b.beats)} of {bpb} beats
                      </span>
                      <button type="button" className={chip} aria-pressed={ok} onClick={() => setScan({ ...scan, confirmed: ok ? scan.confirmed.filter((x) => x !== b.bar) : [...scan.confirmed, b.bar] })}>
                        {ok ? "✓ Looks right" : "Looks right"}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
      )}

      {/* 2: see it before it is saved */}
      {parsed.notes.length > 0 && (
        <section aria-label="Preview" data-melody-preview>
          <p className="font-marker text-sm uppercase tracking-wide text-ink-soft">
            Check it against the chords{bars > 8 && !scan ? " (first 8 bars)" : ""}
          </p>
          <div className="mt-1 overflow-x-auto">
            <LeadSheet tune={entered} chords={tune.harmony} moves={[]} onSelect={noop} showWashes={false} perSystem={2} lastBar={scan ? bars : Math.min(bars, 8)} fit />
          </div>
        </section>
      )}
      <p aria-live="polite" className="text-sm text-ink-soft">
        {summary}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy || parsed.errors.length > 0 || parsed.notes.length === 0 || !dirty || unchecked.length > 0}
          title={unchecked.length > 0 ? `Confirm or fix ${unchecked.length} flagged bar${unchecked.length === 1 ? "" : "s"} first` : undefined}
          onClick={() => void save(parsed.notes, `Melody saved on ${tune.title}: ${parsed.notes.length} notes.`)}
          className="tap-lg cursor-pointer rounded-full border-2 border-ink bg-ink px-5 font-marker text-paper-light hover:-rotate-1 disabled:cursor-default disabled:border-ink-faint disabled:bg-transparent disabled:text-ink-faint disabled:hover:rotate-0"
        >
          {busy ? "Saving…" : "Save melody"}
        </button>
        {dirty && (
          <button type="button" onClick={() => (setText(saved), setLoaded(null), setFileError(null), setScan(null))} className={chip}>
            Revert
          </button>
        )}
        {tune.melody.length > 0 && (
          <button type="button" disabled={busy} onClick={() => void save([], `Melody cleared from ${tune.title}.`)} className={chip}>
            Clear melody
          </button>
        )}
        <span className="font-hand text-xs text-ink-faint">
          {tune.rights?.kind === "public-domain" ? "Saved for your own practice, on this device only." : "Saved with the tune, for your own practice."}
        </span>
      </div>

      {/* 3: for a tune you know: play it in, or type it */}
      <details open={parsed.errors.length > 0 || page !== null || undefined} className="rounded-lg border-2 border-dashed border-ink-faint p-2.5">
        <summary className="cursor-pointer font-marker">Know the tune? Play it in or type it</summary>
        <div className="mt-2 space-y-3">
          <section aria-label="Play it in" className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" aria-pressed={stepping} onClick={() => setStepping((s) => !s)} className={`${chip} ${stepping ? "bg-ink text-paper-light hover:bg-ink" : ""}`}>
                🎹 {stepping ? "Listening: play the notes" : "Play it in"}
              </button>
              <span className="font-hand text-sm text-ink-soft">
                {stepping ? "each note you play lands at the cursor, at the length below" : "on your MIDI keyboard, the on-screen keys or ⌨ computer keys"}
              </span>
            </div>
            <div role="group" aria-label="Note length" className="flex flex-wrap items-center gap-1.5">
              {LENGTHS.map((l) => (
                <button key={l.label} type="button" aria-pressed={len === l.beats} onClick={() => setLen(l.beats)} className={`${chip} ${len === l.beats ? "bg-paper-shade" : ""}`}>
                  {l.label}
                </button>
              ))}
              <label className="flex cursor-pointer items-center gap-1 font-marker text-sm">
                <input type="checkbox" checked={dotted} onChange={(e) => setDotted(e.target.checked)} /> dotted
              </label>
              <span className="mx-1 text-ink-faint" aria-hidden>
                |
              </span>
              <button type="button" onClick={() => append("r")} className={chip} title="A rest of this length">
                + rest
              </button>
              <button type="button" onClick={undo} disabled={parsed.notes.length === 0} className={chip} title="Take back the last note">
                ↶ undo note
              </button>
            </div>
          </section>

          <div>
            <label htmlFor="melody-text" className="font-marker text-sm uppercase tracking-wide text-ink-soft">
              The melody
            </label>
            <textarea
              id="melody-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={Math.min(14, Math.max(5, text.split("\n").length + 1))}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              placeholder={"| r:1 E5:0.5 G5 A5:1.5 |\n| B5:2 r:2 |"}
              className="mt-1 w-full rounded-lg border-2 border-ink bg-paper-light p-2 font-mono text-sm leading-relaxed"
            />
            <details className="mt-1 text-sm text-ink-soft">
              <summary className="cursor-pointer font-marker">How to type it</summary>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                <li>
                  A note is its name and octave: <code>E5</code>, <code>Bb4</code>, <code>F#5</code>. Leave the octave off and it goes to the nearest one, so a run is <code>E G A B</code>.
                </li>
                <li>
                  <code>:0.5</code> sets a length in beats (<code>:2</code> is a half note in 4/4, <code>:1.5</code> a dotted quarter). It sticks until you change it. <code>e</code>, <code>q</code>, <code>h</code>, <code>w</code> work too.
                </li>
                <li>
                  <code>r:2</code> is a rest. <code>|</code> starts the next bar; a bar that fills up moves on by itself, and a note may run over the barline.
                </li>
                <li>A bar is {bpb} beats. Beat 1 of the box is bar 1 beat 1: start a pickup with a rest.</li>
              </ul>
            </details>
            {parsed.errors.length > 0 && (
              <ul role="alert" className="mt-1 space-y-0.5 text-sm" style={{ color: "var(--color-wash-brick)" }}>
                {parsed.errors.slice(0, 5).map((e) => (
                  <li key={e}>{e}</li>
                ))}
                {parsed.errors.length > 5 && <li>…and {parsed.errors.length - 5} more.</li>}
              </ul>
            )}
          </div>
        </div>
      </details>
      </div>
    </div>
  );
}
