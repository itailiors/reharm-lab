import { useEffect, useMemo, useState } from "react";
import { prettyNote, symbol, voicingForms, VOICING_STYLES, type ChordEvent, type VoicingStyle } from "@reharm/theory-core";
import { player } from "../../audio/player";
import { ChordName } from "../ChordName";
import { PenKeyboard } from "../practice/PenKeyboard";
import { ScrollKeys } from "../practice/ScrollKeys";

/**
 * The voicing dock: tap a chord on the lead sheet and its shape shows right under the page,
 * on a keyboard, with each key named. Three styles a newcomer can start with (the Voicings tab's
 * own first three); every shape comes from the engine's `voicingForms`, so the dock can only
 * show what the band plays. Nothing shows until a chord is tapped.
 */

/** Beginner first, as on the Voicings tab. */
const DOCK_STYLES: { id: VoicingStyle; label: string }[] = [
  { id: "shell", label: "Simple" },
  { id: "close", label: "Jazz pianist" },
  { id: "drop2", label: "Open" },
];

const HINT = Object.fromEntries(VOICING_STYLES.map((s) => [s.id, s.hint])) as Record<VoicingStyle, string>;

/** Degree as a player says it on the key: "3rd", "♭7", "9th". */
const keyWord = (d: string) =>
  ({ "1": "root", "3": "3rd", b3: "♭3", "5": "5th", b5: "♭5", "#5": "♯5", "7": "7th", b7: "♭7", "6": "6th", "9": "9th", b9: "♭9", "#9": "♯9", "11": "11", "#11": "♯11", "13": "13", b13: "♭13" })[d] ??
  d.replace("b", "♭").replace("#", "♯");

interface Props {
  chord: ChordEvent;
  narrow?: boolean;
  onClose: () => void;
}

export function VoicingDock({ chord, narrow = false, onClose }: Props) {
  const [style, setStyle] = useState<VoicingStyle>("shell");
  const [shape, setShape] = useState(0);
  const forms = useMemo(() => voicingForms(chord, style), [chord, style]);
  // a new chord or style starts on the engine's own first choice
  useEffect(() => setShape(0), [chord.id, style]);
  const form = forms[Math.min(shape, forms.length - 1)];
  if (!form) return null;

  const midis = form.notes.map((n) => n.midi);
  const lo = Math.min(...midis);
  const hi = Math.max(...midis);
  // a wide screen shows the keys in play from a C to a B, with an octave of room below;
  // a phone gets two octaves of full-size keys that scroll to the shape (ScrollKeys)
  const low = Math.max(21, lo - (lo % 12) - 12);
  const high = Math.min(108, hi + (11 - (hi % 12)));
  const keyMarks = {
    target: midis,
    hands: form.notes.map((n) => ({ midi: n.midi, hand: n.hand })),
    keyLabels: form.notes.map((n) => ({ midi: n.midi, label: keyWord(n.degree) })),
    labels: form.notes.map((n) => ({ midi: n.midi, label: prettyNote(n.name) })),
    showSplit: false,
  };
  const left = form.notes.filter((n) => n.hand === "L");
  const right = form.notes.filter((n) => n.hand === "R");
  const names = (ns: typeof form.notes) => ns.map((n) => prettyNote(n.name)).join(" ");

  return (
    <section data-voicing-dock={chord.id} aria-label={`How to play ${symbol(chord)}`} className="mt-3 rounded-lg border-2 border-dashed border-ink-soft bg-paper-light/70 p-3 text-ink">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className="font-hand text-base text-ink-soft">
          How to play <ChordName symbol={symbol(chord)} className="font-marker text-xl text-ink" />
        </h3>
        <div role="group" aria-label="Voicing style" className="flex flex-wrap gap-1.5">
          {DOCK_STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              data-dock-style={s.id}
              aria-pressed={s.id === style}
              onClick={() => setStyle(s.id)}
              className={`cursor-pointer rounded-full border-2 border-ink px-2.5 py-0.5 font-marker text-sm ${s.id === style ? "bg-ink text-paper-light" : "bg-paper hover:bg-paper-shade"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={onClose} aria-label="Close how to play" className="ml-auto cursor-pointer rounded-full px-2 font-marker text-lg text-ink-soft hover:text-ink">
          ×
        </button>
      </div>
      <p className="mt-1 font-hand text-sm text-ink-soft">{form.fellBack ? "This chord doesn't fit that style, so here it is packed close." : HINT[style]}</p>
      <div className="mt-2">{narrow ? <ScrollKeys focus={midis} {...keyMarks} short /> : <PenKeyboard low={low} high={high} {...keyMarks} />}</div>
      <p className="mt-1 text-sm" data-dock-hands>
        {left.length > 0 && (
          <>
            <span className="font-hand text-ink-soft">Left hand </span>
            <span className="font-marker">{names(left)}</span>
            <span className="font-hand text-ink-soft"> · </span>
          </>
        )}
        <span className="font-hand text-ink-soft">Right hand </span>
        <span className="font-marker">{names(right)}</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          data-dock-hear
          onClick={() => void player.playNotes(midis, 1.8)}
          className="tap-lg cursor-pointer rounded-full border-2 border-ink bg-wash-mustard/40 px-3 font-marker hover:bg-wash-mustard/60"
        >
          ▶ Hear it
        </button>
        {forms.length > 1 && (
          <button
            type="button"
            data-dock-next
            onClick={() => setShape((i) => (i + 1) % forms.length)}
            className="tap-lg cursor-pointer rounded-full border-2 border-ink px-3 font-marker hover:bg-paper-shade"
          >
            Another shape ({Math.min(shape, forms.length - 1) + 1} of {forms.length})
          </button>
        )}
      </div>
    </section>
  );
}
