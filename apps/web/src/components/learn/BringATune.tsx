import { useRef } from "react";
import { canReadCharts } from "../../library/api";

/** How a tune came in from "Bring a tune": typed, or read (or copied) off a page. */
export type BringWay = { kind: "type" } | { kind: "page"; file: File };

interface Props {
  /** Paste an iReal Pro link (left out where the link box is already on screen). */
  onIReal?: () => void;
  onWay: (way: BringWay) => void;
  /** The melody entry for the tune on the stand (left out when it can't take one). */
  melodyFor?: { title: string; has: boolean; onOpen: () => void };
  chip: string;
}

/**
 * Every way to bring your own tune, in one row (handoff 2026-12-17: the photo/PDF reader hid inside
 * Type the changes and "Add the melody"). The start card and the setlist drawer both show it.
 * The page picker opens straight from this tap: a picker opened later, after a re-render, loses the
 * tap's permission on phones. Where a chord reader is on, picking the page sends it, so the line
 * saying so sits under the chip, before the pick.
 */
export function BringATune({ onIReal, onWay, melodyFor, chip }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <ul data-bring-a-tune className="mt-1 flex flex-wrap gap-2">
        <li>
          <button type="button" data-bring="page" onClick={() => fileRef.current?.click()} className={`${chip} bg-ink text-paper-light hover:bg-ink`}>
            {canReadCharts ? "📷 Chords from a photo or PDF" : "📂 Copy chords from a photo or PDF"}
          </button>
          <input
            ref={fileRef}
            type="file"
            hidden
            accept="image/*,application/pdf"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) onWay({ kind: "page", file });
            }}
          />
        </li>
        {onIReal && (
          <li>
            <button type="button" data-bring="ireal" onClick={onIReal} className={chip}>
              iReal Pro link
            </button>
          </li>
        )}
        <li>
          <button type="button" data-bring="type" onClick={() => onWay({ kind: "type" })} className={chip}>
            ✍ Type the changes
          </button>
        </li>
        {melodyFor && (
          <li>
            <button type="button" data-bring="melody" onClick={melodyFor.onOpen} className={chip}>
              🎵 {melodyFor.has ? "Edit the melody of" : "Add the melody to"} {melodyFor.title}
            </button>
          </li>
        )}
      </ul>
      {canReadCharts && <p data-bring-sends className="mt-1 text-xs text-ink-soft">A photo or PDF goes to an AI service (Anthropic) to read the chords; Reharm Lab doesn't keep it.</p>}
      {melodyFor && <p className="mt-1 text-xs text-ink-soft">The melody comes from a MusicXML or MIDI file, or you enter it note by note from your page.</p>}
    </>
  );
}
