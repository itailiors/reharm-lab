import { BUNDLED_TUNES, bundledTuneSummary, isMoodTuneId, withMelody, type NoteEvent, type Tune, type TuneSummary, type TypedChart } from "@reharm/theory-core";
import { DEMO } from "../demo";
import { apiFetch, reportApiUnreachable } from "./apiStatus";
import { importedMelody, importedSetlists, importedTune, importedTunes, importLocally, importTypedLocally, removeImported, saveLocalMelody } from "./demoImports";

export type { TuneSummary };

export interface Setlist {
  id: number;
  name: string;
  tuneIds: string[];
}

export interface ImportResult {
  playlist: string | null;
  imported: { id: string; title: string; bars: number; warnings: string[]; updated: boolean }[];
}

export class LibraryError extends Error {
  /** HTTP status, or 0 when the API couldn't be reached at all. */
  constructor(
    message: string,
    readonly status = 0,
  ) {
    super(message);
  }
  get unreachable() {
    return this.status === 0 || this.status === 502 || this.status === 504;
  }
}

const UNREACHABLE = "Can't reach the library API. Start it with npm run dev.";

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch(`/api${path}`, init);
  if (!res) throw new LibraryError(UNREACHABLE);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    // The Vite dev proxy answers 502/504 (with no JSON) when the API process is down.
    if (!body && res.status >= 500) reportApiUnreachable();
    throw new LibraryError(body?.error ?? (res.status >= 500 ? UNREACHABLE : `HTTP ${res.status}`), res.status);
  }
  return body as T;
}

// ── the read-only demo: the bundled tunes stand in for the library (no API, no writes) ──
const DEMO_SETLIST = "Demo library";
const summary = (t: Tune): TuneSummary => bundledTuneSummary(t, [DEMO_SETLIST]);
// The SUB SHEET charts (~70 kB) load only when a link asks for one, so they stay out of the entry chunk.
// The Same Tune, New Mood tunes (`mood-…`) load the same way.
const findTune = async (id: string): Promise<Tune | undefined> =>
  id.startsWith("subsheet-")
    ? (await import("@reharm/theory-core/subsheet")).findBundledTune(id)
    : isMoodTuneId(id)
      ? (await import("@reharm/theory-core/moods")).findMoodTune(id)
      : BUNDLED_TUNES.find((t) => t.id === id);

async function bundled(id: string): Promise<Tune> {
  const t = (await findTune(id)) ?? (await importedTune(id));
  if (!t) throw new LibraryError(`“${id}” isn't in the demo library.`, 404);
  const melody = await importedMelody(id); // a melody the visitor entered, kept in this browser
  return melody ? withMelody(t, melody) : t;
}

// The demo's on-device iReal imports (see demoImports.ts): kept as a feature (v1-focus item 4).
const demoTunes = async (): Promise<TuneSummary[]> => {
  const lists = Object.entries(await importedSetlists());
  return [
    ...BUNDLED_TUNES.map(summary),
    ...(await importedTunes()).map(({ tune, style, warnings }) => ({
      ...summary(tune),
      style,
      source: tune.source.kind, // "ireal", or "manual" for typed changes: either can be deleted
      warnings,
      setlists: lists.filter(([, ids]) => ids.includes(tune.id)).map(([name]) => name),
    })),
  ];
};
const demoSetlists = async (): Promise<Setlist[]> => [
  { id: 1, name: DEMO_SETLIST, tuneIds: BUNDLED_TUNES.map((t) => t.id) },
  ...Object.entries(await importedSetlists()).map(([name, tuneIds], i) => ({ id: i + 2, name, tuneIds })),
];
const asLibraryError = (e: unknown) => new LibraryError(e instanceof Error ? e.message : String(e), 422);

export const fetchTunes = () => (DEMO ? Promise.resolve().then(demoTunes) : call<TuneSummary[]>("/tunes"));
export const fetchSetlists = () => (DEMO ? Promise.resolve().then(demoSetlists) : call<Setlist[]>("/setlists"));
export const fetchTune = (id: string) => (DEMO ? Promise.resolve().then(() => bundled(id)) : call<Tune>(`/tunes/${encodeURIComponent(id)}`));
export const deleteTune = (id: string) =>
  DEMO
    ? Promise.resolve().then(async () => {
        if (!(await removeImported(id))) throw new LibraryError("Only tunes you imported can be deleted from the demo library.", 403);
        return { ok: true as const };
      })
    : call<{ ok: true }>(`/tunes/${encodeURIComponent(id)}`, { method: "DELETE" });
/**
 * Save the melody a player entered on a tune (an empty list clears it) and get the tune back with its
 * coverage recomputed. The demo keeps it in this browser; the library saves it in its database.
 */
export const saveMelody = (id: string, notes: NoteEvent[]): Promise<Tune> =>
  DEMO
    ? Promise.resolve().then(async () => {
        await saveLocalMelody(id, notes);
        return bundled(id);
      })
    : call<Tune>(`/tunes/${encodeURIComponent(id)}/melody`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ notes }),
      });
/** Changes typed on the front door → a tune in the library (the demo keeps it in this browser). */
export const importChart = (chart: TypedChart): Promise<ImportResult> =>
  DEMO
    ? Promise.resolve().then(async () => {
        try {
          return await importTypedLocally(chart);
        } catch (e) {
          throw asLibraryError(e);
        }
      })
    : call<ImportResult>("/import/chart", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(chart),
      });
export const importIReal = (url: string): Promise<ImportResult> =>
  DEMO
    ? Promise.resolve().then(async () => {
        if (!url.trim()) throw new LibraryError("Paste an iReal Pro link first.", 400);
        try {
          return await importLocally(url, new Set(BUNDLED_TUNES.map((t) => t.id)));
        } catch (e) {
          throw asLibraryError(e);
        }
      })
    : call<ImportResult>("/import/ireal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
