import { useEffect, useMemo, useState } from "react";
import type { ChordEvent, Tune } from "@reharm/theory-core";
import { clipScore } from "./clipScore";
import { canRecordClip, recordClip, type RecordedClip } from "./recordClip";

/**
 * "Before & after clip": records the same few bars as written and then as your version, on the
 * app's piano, as a short audio file you can play back, save, or send from the phone's share sheet.
 * Nothing leaves the browser unless you share it yourself.
 */

interface Props {
  tune: Tune;
  before: readonly ChordEvent[];
  after: readonly ChordEvent[];
  bars: number;
  onClose: () => void;
}

type State = { kind: "idle" } | { kind: "recording"; step: 0 | 1 | null } | { kind: "done"; clip: RecordedClip } | { kind: "failed" };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function ClipCard({ tune, before, after, bars, onClose }: Props) {
  const score = useMemo(() => clipScore(tune, before, after, bars), [tune, before, after, bars]);
  const [state, setState] = useState<State>({ kind: "idle" });
  // a new tune or version makes an old recording stale
  useEffect(() => setState({ kind: "idle" }), [score]);
  useEffect(() => () => (state.kind === "done" ? URL.revokeObjectURL(state.clip.url) : undefined), [state]);

  const record = async () => {
    if (!score) return;
    setState({ kind: "recording", step: null });
    const clip = await recordClip(score, (step) => setState((s) => (s.kind === "recording" ? { kind: "recording", step } : s)));
    setState(clip ? { kind: "done", clip } : { kind: "failed" });
  };

  const fileName = (c: RecordedClip) => `${slug(tune.title)}-before-and-after.${c.ext}`;
  const share = async (c: RecordedClip) => {
    const file = new File([c.blob], fileName(c), { type: c.blob.type });
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: `${tune.title}: before and after` }).catch(() => {});
  };
  const canShareFiles = typeof navigator !== "undefined" && !!navigator.canShare;

  return (
    <section data-clip-card aria-label="Before and after clip" className="mb-4 rounded-lg border-2 border-dashed border-ink-soft bg-paper-light/70 p-3 text-ink">
      <div className="flex items-start gap-2">
        <h2 className="font-marker text-lg">🎧 Before & after clip</h2>
        <button type="button" onClick={onClose} aria-label="Close the clip" className="ml-auto cursor-pointer rounded-full px-2 font-marker text-lg text-ink-soft hover:text-ink pointer-coarse:min-h-11">
          ×
        </button>
      </div>
      {!score ? (
        <p className="mt-1 font-hand text-base text-ink-soft">Your version sounds the same as the original so far. Turn the dial up or add a move, and there will be something to hear.</p>
      ) : !canRecordClip() ? (
        <p className="mt-1 font-hand text-base text-ink-soft">This browser can't record audio. Try Chrome, Firefox or Safari.</p>
      ) : (
        <>
          <p className="mt-1 font-hand text-base text-ink-soft">
            Bars {score.fromBar}–{score.toBar}, first as written, then your version, with the melody on top. About {Math.round(score.seconds)} seconds.
          </p>
          {state.kind === "recording" ? (
            <p className="mt-2 font-marker text-2xl" aria-live="polite" data-clip-step={state.step ?? ""}>
              ● {state.step === 1 ? "After: your version" : "Before: as written"}
            </p>
          ) : (
            <button type="button" data-clip-record onClick={() => void record()} className="tap-lg mt-2 cursor-pointer rounded-full border-2 border-ink bg-wash-mustard/40 px-3 font-marker hover:bg-wash-mustard/60">
              {state.kind === "done" ? "● Record again" : "● Record the clip"}
            </button>
          )}
          {state.kind === "failed" && <p className="mt-2 font-hand text-base text-pen">The recording stopped before the end. Try again, and keep other sounds off while it plays.</p>}
          {state.kind === "done" && (
            <div className="mt-3 space-y-2">
              <audio controls src={state.clip.url} className="w-full max-w-md" />
              <div className="flex flex-wrap gap-2">
                <a href={state.clip.url} download={fileName(state.clip)} className="tap-lg rounded-full border-2 border-ink px-3 font-marker no-underline hover:bg-paper-shade">
                  ⬇ Save the clip
                </a>
                {canShareFiles && (
                  <button type="button" onClick={() => void share(state.clip)} className="tap-lg cursor-pointer rounded-full border-2 border-ink px-3 font-marker hover:bg-paper-shade">
                    Share…
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
