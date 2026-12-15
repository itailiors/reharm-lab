import type { MyVersion } from "../../library/myVersions";

interface Props {
  /** This tune's kept version, or null. */
  version: MyVersion | null;
  /** The reharm on the stand is the kept version. */
  matches: boolean;
  /** Nothing to keep yet (the dial is at 0 with no picks). */
  empty: boolean;
  onKeep: () => void;
  onRestore: () => void;
  onForget: () => void;
  /** How many tunes you've kept a version of (all of them), and the way to see them all. */
  total: number;
  onShowAll: () => void;
}

const btn = "cursor-pointer rounded-full border-2 border-ink px-3 py-0.5 font-marker text-sm hover:-rotate-1 hover:bg-paper-shade pointer-coarse:min-h-11";
const quiet = "cursor-pointer font-marker text-xs text-ink-soft underline decoration-dotted hover:text-ink pointer-coarse:min-h-11";

/**
 * Keep (vision step 4): save the reharm on the stand as your version of this tune, so it comes
 * back the next time you open it. Lives under the move count in "Reharm & tricks".
 */
export function MyVersionBar({ version, matches, empty, onKeep, onRestore, onForget, total, onShowAll }: Props) {
  const all = total > 0 && (
    <button type="button" data-my-versions-all onClick={onShowAll} className={quiet}>
      All your versions ({total})
    </button>
  );
  if (!version) {
    if (empty) return null;
    return (
      <div data-my-version="none" className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <button type="button" onClick={onKeep} className={btn}>
          📌 Keep as my version
        </button>
        <span className="font-hand text-xs text-ink-soft">Comes back next time you open this tune. Saved in this browser.</span>
        {all}
      </div>
    );
  }
  if (matches) {
    return (
      <div data-my-version="kept" className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-marker text-sm">📌 This is your version</span>
        <button type="button" onClick={onForget} className={quiet}>
          Forget it
        </button>
        {all}
      </div>
    );
  }
  return (
    <div data-my-version="changed" className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button type="button" onClick={onKeep} className={btn}>
        📌 Keep this instead
      </button>
      <button type="button" onClick={onRestore} className={quiet}>
        Back to my version
      </button>
      {all}
    </div>
  );
}
