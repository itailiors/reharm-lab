import type { LineVoice } from "@reharm/theory-core";

/** The voice pills' words (DESIGN.md §2 strip: (● 3rd→7th) (○ 7th→3rd) (○ Tenor)). */
export const VOICE_LABEL: Record<LineVoice, string> = { "3rd": "3rd → 7th", "7th": "7th → 3rd", tenor: "Tenor" };

/** A strip pill: solid ink when on, dashed when off; on a touch-first device at least 44 px tall (DESIGN.md §8). */
export const pill = (on: boolean, touch = false) =>
  `cursor-pointer rounded-full border-2 px-3 py-0.5 font-marker disabled:cursor-not-allowed disabled:opacity-50 ${
    touch ? "inline-flex min-h-11 items-center " : ""
  }${on ? "border-ink bg-ink text-paper-light" : "border-dashed border-ink-soft hover:bg-paper-shade"}`;
