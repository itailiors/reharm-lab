import type { Ladder } from "../../practice/tempoLadder";
import { ladderBpm } from "../../practice/tempoLadder";

/**
 * Loop one tricky bar: a small card under the lead sheet while one bar loops. You say when you nailed
 * it and the band speeds up a rung; "Slower" steps down. You judge it, so it works with no MIDI keyboard.
 */
export function BarLadder({ bar, ladder, onNailed, onSlower, onStop }: { bar: number; ladder: Ladder; onNailed: () => void; onSlower: () => void; onStop: () => void }) {
  const bpm = ladderBpm(ladder);
  const top = ladder.steps.length - 1;
  return (
    <div data-bar-ladder data-ladder-rung={ladder.rung} className="mt-3 rounded-md border-2 border-ink bg-paper-light p-3 shadow-[3px_3px_0_var(--color-ink-faint)]">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-marker text-base">
          Looping bar {bar} · ♩ = {bpm}
        </p>
        <button type="button" onClick={onStop} aria-label="Stop looping this bar" className="cursor-pointer font-marker text-lg text-ink-soft hover:text-ink pointer-coarse:min-h-10 pointer-coarse:min-w-10">
          ×
        </button>
      </div>
      <ol aria-label="Tempo steps" className="mt-2 flex items-center gap-1.5">
        {ladder.steps.map((s, i) => (
          <li
            key={s}
            title={`♩ = ${s}`}
            className={`h-2.5 flex-1 rounded-full border border-ink ${i < ladder.rung || (ladder.done && i === top) ? "bg-wash-sage" : i === ladder.rung ? "bg-wash-mustard" : "bg-paper"}`}
          />
        ))}
      </ol>
      <p className="mt-2 font-hand text-sm text-ink-soft">
        {ladder.done
          ? "Nailed at full tempo. That bar is yours."
          : ladder.rung === top
            ? "Full tempo now. Play it clean once more and it's done."
            : "Play along until it feels easy, then step up."}
      </p>
      {!ladder.done && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            data-ladder-nailed
            onClick={onNailed}
            className="cursor-pointer rounded-full border-2 border-ink bg-paper px-3 py-0.5 font-marker text-sm hover:-rotate-1 hover:bg-paper-shade pointer-coarse:min-h-10"
          >
            ✓ Nailed it{ladder.rung < top ? ", faster" : ""}
          </button>
          <button
            type="button"
            data-ladder-slower
            onClick={onSlower}
            disabled={ladder.rung === 0}
            className="cursor-pointer rounded-full border-2 border-dashed border-ink-faint px-3 py-0.5 font-marker text-sm text-ink-soft hover:border-ink hover:text-ink disabled:cursor-default disabled:opacity-40 pointer-coarse:min-h-10"
          >
            Slower
          </button>
        </div>
      )}
    </div>
  );
}
