import { formBars } from "./time";
import type { Tune } from "./types";

/** One row of the tune library, as `GET /api/tunes` serves it and the static demo builds it. */
export interface TuneSummary {
  id: string;
  title: string;
  composer: string | null;
  key: string;
  meter: string;
  style: string | null;
  bars: number;
  source: string;
  warnings: string[];
  setlists: string[];
  updatedAt: number;
}

/** The library row for a bundled tune (no database: the API's demo mode and the static demo). */
export function bundledTuneSummary(t: Tune, setlists: string[] = []): TuneSummary {
  return {
    id: t.id,
    title: t.title,
    composer: t.composer ?? null,
    key: t.key.tonic,
    meter: t.meter.join("/"),
    style: t.feel === "waltz" ? "Jazz Waltz" : t.feel === "swing" ? "Medium Swing" : t.feel,
    bars: formBars(t),
    source: t.rights?.kind === "original" ? "original" : t.rights?.kind === "public-domain" ? "public domain" : t.source.kind,
    warnings: t.melodyCoverage === "none" ? ["Chord changes only, so moves aren't melody-checked."] : [],
    setlists,
    updatedAt: 0,
  };
}
