import { formBars, parseIRealUrl, parseTypedChart, type NoteEvent, type Tune, type TypedChart } from "@reharm/theory-core";

/*
 * iReal Pro imports in the static demo, kept in this browser only (IndexedDB, or memory when it's
 * unavailable). Nothing is sent anywhere: the link is parsed on the device. IndexedDB rather than
 * localStorage because a big playlist is large (Jazz 1460 is about 11 MB parsed; Safari caps
 * localStorage at 5 MB).
 *
 * A kept feature (v1-focus item 4, "Try it on a tune you know"; settles mvp-release.md item 11b).
 * Imported tunes never ship: they live only in the visitor's own browser, like a personal iReal library.
 */

export interface StoredImport {
  tune: Tune;
  style: string | null;
  warnings: string[];
}
export interface ImportStore {
  tunes: Record<string, StoredImport>;
  /** Melodies the visitor entered, by tune id (bundled tunes included): laid over the tune when it opens. */
  melodies?: Record<string, NoteEvent[]>;
  /** playlist name → tune ids, in playlist order */
  setlists: Record<string, string[]>;
}
export interface StoreBackend {
  get(): Promise<ImportStore | undefined>;
  put(s: ImportStore): Promise<void>;
}

const empty = (): ImportStore => ({ tunes: {}, setlists: {} });

function indexedDbBackend(): StoreBackend {
  const db = new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("reharm-demo-imports", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("kv");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const run = <T>(mode: IDBTransactionMode, op: (s: IDBObjectStore) => IDBRequest<T>) =>
    db.then(
      (d) =>
        new Promise<T>((resolve, reject) => {
          const req = op(d.transaction("kv", mode).objectStore("kv"));
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        }),
    );
  return {
    get: () => run<ImportStore | undefined>("readonly", (s) => s.get("store")),
    put: (v) => run("readwrite", (s) => s.put(v, "store")).then(() => undefined),
  };
}

let backend: StoreBackend | null = null;
let cache: Promise<ImportStore> | null = null;

function load(): Promise<ImportStore> {
  if (!cache) {
    try {
      backend ??= typeof indexedDB === "undefined" ? null : indexedDbBackend();
    } catch {
      backend = null;
    }
    cache = (backend?.get() ?? Promise.resolve(undefined)).then((s) => s ?? empty()).catch(() => empty());
  }
  return cache;
}
async function save(s: ImportStore): Promise<void> {
  cache = Promise.resolve(s);
  await backend?.put(s).catch(() => {
    /* private mode or quota: keep them for this visit only */
  });
}

export const importedTunes = async (): Promise<StoredImport[]> => Object.values((await load()).tunes);
export const importedTune = async (id: string): Promise<Tune | undefined> => (await load()).tunes[id]?.tune;
export const importedSetlists = async (): Promise<Record<string, string[]>> => (await load()).setlists;

export const importedMelody = async (id: string): Promise<NoteEvent[] | undefined> => (await load()).melodies?.[id];

/** Keep (or, with no notes, forget) the melody the visitor entered for a tune. Stays in this browser. */
export async function saveLocalMelody(id: string, notes: NoteEvent[]): Promise<void> {
  const store = await load();
  const { [id]: _old, ...rest } = store.melodies ?? {};
  await save({ ...store, melodies: notes.length > 0 ? { ...rest, [id]: notes } : rest });
}

/** Parse an irealb:// link on the device and keep its songs. Same result shape as the API's import. */
export async function importLocally(url: string, reservedIds: ReadonlySet<string>) {
  const parsed = parseIRealUrl(url); // throws IRealParseError with a readable message
  const store = await load();
  const tunes = { ...store.tunes };
  const seen = new Map<string, number>();
  const imported = parsed.songs.map(({ tune, style, warnings }) => {
    const n = (seen.get(tune.id) ?? 0) + 1;
    seen.set(tune.id, n);
    let id = n > 1 ? `${tune.id}-${n}` : tune.id;
    // never shadow a bundled tune: its id is what deep links and the demo files key on
    if (reservedIds.has(id)) id = `${id}-ireal`;
    const updated = id in tunes;
    tunes[id] = { tune: { ...tune, id }, style, warnings };
    return { id, title: tune.title, bars: formBars(tune), warnings, updated };
  });
  const setlists = parsed.playlist ? { ...store.setlists, [parsed.playlist]: imported.map((s) => s.id) } : store.setlists;
  await save({ ...store, tunes, setlists }); // keeps the melodies entered so far
  return { playlist: parsed.playlist, imported };
}

/** Keep changes typed on the front door (see theory-core's typed.ts). Same result shape as the API's. */
export async function importTypedLocally(chart: TypedChart) {
  const { tune, style, warnings } = parseTypedChart(chart); // throws ChartTextError with a readable message
  const store = await load();
  const updated = tune.id in store.tunes;
  await save({ ...store, tunes: { ...store.tunes, [tune.id]: { tune, style, warnings } } });
  return { playlist: null, imported: [{ id: tune.id, title: tune.title, bars: formBars(tune), warnings, updated }] };
}

export async function removeImported(id: string): Promise<boolean> {
  const store = await load();
  if (!(id in store.tunes)) return false;
  const { [id]: _gone, ...tunes } = store.tunes;
  const setlists = Object.fromEntries(
    Object.entries(store.setlists)
      .map(([name, ids]) => [name, ids.filter((x) => x !== id)] as const)
      .filter(([, ids]) => ids.length > 0),
  );
  const { [id]: _melody, ...melodies } = store.melodies ?? {};
  await save({ tunes, setlists, melodies });
  return true;
}

/** Tests only: swap the storage, and drop the cache (a "reload"). */
export function _setDemoImportsBackend(b: StoreBackend | null): void {
  backend = b;
  cache = null;
}
