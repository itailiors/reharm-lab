import { prettyNote, readTypedChanges, type TypedChart } from "@reharm/theory-core";
import { useEffect, useMemo, useRef, useState } from "react";
import { pen } from "../../design/tokens";

interface Props {
  /** Save the chart and put it on the stand. Rejects with a readable message. */
  onSubmit: (chart: TypedChart) => Promise<void>;
  onCancel: () => void;
}

const HOW = "Put | between bars and a space between chords in a bar. / holds a beat, % repeats a bar.";

/**
 * Type the changes yourself (Duet backlog item 9): for anyone without iReal Pro. The line under the
 * box reads the chart as you type ("8 bars in A minor"), or names the bar it can't read.
 */
export function TypeChanges({ onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  useEffect(() => titleRef.current?.focus(), []);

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

  return (
    <form
      data-type-changes
      aria-labelledby="type-changes-h"
      className="mt-4 max-w-[640px] space-y-2"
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
        rows={4}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        placeholder="Am7 | Dm7 | G7 | Cmaj7 C7 |"
        className={`${field} resize-y font-mono text-sm leading-relaxed`}
      />
      <p id="type-changes-reading" data-type-reading={reading ? (reading.ok ? "ok" : "bad") : "empty"} aria-live="polite" className="font-hand text-sm" style={reading && !reading.ok ? { color: pen.red } : undefined}>
        {reading ? reading.line : <span className="text-ink-soft">{HOW}</span>}
      </p>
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
  );
}
