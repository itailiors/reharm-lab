import { MOODS, moodInfo, type MoodId } from "@reharm/theory-core";

/** Each mood's wash: the same four colours as the mood page and the videos. */
export const MOOD_WASH: Record<MoodId, string> = {
  sad: "var(--color-wash-blue)",
  dreamy: "var(--color-wash-sage)",
  spooky: "var(--color-wash-brick)",
  jazz: "var(--color-wash-mustard)",
  bittersweet: "color-mix(in srgb, var(--color-wash-blue) 55%, var(--color-wash-brick))",
  neosoul: "color-mix(in srgb, var(--color-wash-sage) 55%, var(--color-ink-soft))",
};

interface Props {
  mood: MoodId | null;
  onPick: (m: MoodId | null) => void;
  /** How many chords the mood changed (underlined in red on the sheet). */
  changed: number;
  /** Start the band (or stop it): hearing the mood is the point. */
  onPlay: () => void;
  playing: boolean;
  /** Keep this mood as your version of the tune. */
  onKeep: () => void;
  /** The mood on the stand is already your kept version. */
  kept: boolean;
}

const chip =
  "relative cursor-pointer rounded-full border-2 border-ink px-3 py-0.5 font-marker text-base transition-transform hover:-rotate-1 pointer-coarse:min-h-11";
const quiet = "cursor-pointer font-marker text-sm text-ink-soft underline decoration-dotted hover:text-ink pointer-coarse:min-h-11";

/**
 * Same Tune, New Mood, on the tune screen itself (no new tab): one labelled row of moods. Nothing is
 * picked at first, so a newcomer hears the tune as written; a pick swaps the chords (theory-core's
 * moodVersion) and shows one short card; tapping the same mood again goes back to as written.
 */
export function MoodRow({ mood, onPick, changed, onPlay, playing, onKeep, kept }: Props) {
  const info = mood ? moodInfo(mood) : null;
  return (
    <div data-mood-row className="mt-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby="mood-row-label">
        <span id="mood-row-label" className="font-hand text-base text-ink-soft">
          Hear it in another mood:
        </span>
        {MOODS.map((m) => {
          const on = m.id === mood;
          return (
            <button
              key={m.id}
              type="button"
              data-mood={m.id}
              aria-pressed={on}
              onClick={() => onPick(on ? null : m.id)}
              className={`${chip} ${on ? "-rotate-1 text-paper-light" : "bg-paper-light"}`}
              style={on ? { background: MOOD_WASH[m.id], borderColor: MOOD_WASH[m.id] } : undefined}
            >
              {m.label}
            </button>
          );
        })}
      </div>
      {info && mood && (
        <div
          data-mood-card={mood}
          className="mt-2 -rotate-[0.3deg] rounded-md border-2 border-dashed px-3 py-2"
          style={{ borderColor: MOOD_WASH[mood], background: `color-mix(in srgb, ${MOOD_WASH[mood]} 10%, transparent)` }}
        >
          <p className="font-hand text-base">
            <span className="font-marker font-bold">{info.label}.</span> {info.blurb}{" "}
            <span className="text-ink-soft">
              {changed === 1 ? "1 chord changed" : `${changed} chords changed`}, underlined in red. Same melody.
            </span>
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
            <button type="button" data-mood-play onClick={onPlay} className={`${chip} bg-paper-light`}>
              {playing ? "■ Stop" : `▶ Hear it ${info.label.toLowerCase()}`}
            </button>
            {kept ? (
              <span className="font-marker text-sm">📌 Your version</span>
            ) : (
              <button type="button" data-mood-keep onClick={onKeep} className={quiet}>
                📌 Make it mine
              </button>
            )}
            <button type="button" data-mood-clear onClick={() => onPick(null)} className={quiet}>
              Back to as written
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
