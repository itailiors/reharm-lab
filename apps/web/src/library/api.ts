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
/** The chords a vision model read off a lead-sheet page (`apps/api/src/readChart.ts`), for the player to check. */
export interface PageReading {
  title: string;
  tonic: string;
  minor: boolean;
  meter: string;
  bars: string[];
  /** 1-based bars to check first. */
  unsure: number[];
  notes: string[];
}
/**
 * The hosted chord reader the static demo calls (an API server with READ_CHART_PUBLIC=true), set at build
 * time; unset, the demo offers no reading and still makes no request anywhere.
 */
const READER_URL = (import.meta.env.VITE_READER_URL as string | undefined)?.replace(/\/+$/, "");
export const canReadCharts = !DEMO || !!READER_URL;

/** Longest side a photo is sent at: plenty for chord symbols (the test pages read well at 800–950 px). */
const SEND_PX = 2400;

/**
 * A photo shrunk to SEND_PX on its long side as a JPEG, so a 12 MP phone picture stays well under the
 * reader's 5 MB image limit and uploads fast. PDFs, small pictures and anything the browser can't
 * decode (HEIC outside Safari) go as they are, and the server says what it can't take.
 */
async function forSending(page: Blob): Promise<Blob> {
  if (!page.type.startsWith("image/")) return page;
  try {
    const bitmap = await createImageBitmap(page);
    const scale = SEND_PX / Math.max(bitmap.width, bitmap.height);
    if (scale >= 1 && page.size < 4 * 1024 * 1024) {
      bitmap.close();
      return page;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * Math.min(1, scale));
    canvas.height = Math.round(bitmap.height * Math.min(1, scale));
    const g = canvas.getContext("2d")!;
    g.fillStyle = "#fff"; // a transparent PNG would turn black in a JPEG
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return (await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.9))) ?? page;
  } catch {
    return page;
  }
}

async function hostedRead(page: Blob): Promise<PageReading> {
  const res = await fetch(`${READER_URL}/api/read-chart`, { method: "POST", body: page }).catch(() => null);
  if (!res) throw new LibraryError("Can't reach the chord reader. Check your connection, or type the chords in.");
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new LibraryError(body?.error ?? `The chord reader failed (HTTP ${res.status}).`, res.status);
  return body as PageReading;
}

/** Sends the page to the API (the library's, or the hosted reader in the demo), which has Anthropic read it and stores nothing. */
export const readChart = async (page: Blob): Promise<PageReading> => {
  if (DEMO && !READER_URL) throw new LibraryError("The demo can't read lead sheets.", 403);
  const body = await forSending(page);
  return DEMO ? hostedRead(body) : call<PageReading>("/read-chart", { method: "POST", body });
};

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
