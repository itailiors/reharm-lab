import { BUNDLED_TUNES, scramble } from "@reharm/theory-core";
import { beforeEach, describe, expect, it } from "vitest";
import {
  _setDemoImportsBackend,
  importedMelody,
  importedSetlists,
  importedTune,
  importedTunes,
  importLocally,
  importTypedLocally,
  removeImported,
  saveLocalMelody,
  type ImportStore,
} from "./demoImports";

// Original, made-up charts (no copyrighted songs in the test suite).
const song = (title: string, music: string) => [title, "Lior Itai", "", "Medium Swing", "C", "", "1r34LbKcu7" + scramble(music), "", "0", "3"].join("=");
const playlist = "irealb://" + encodeURIComponent([song("Song One", "[T44C^7 |D-7 G7 |C^7 Z"), song("Song Two", "[T44F^7 |G-7 C7 |F^7 Z"), "My Setlist"].join("==="));

// a stand-in for IndexedDB that survives a "reload" (a dropped cache), via structured clone like the real one
let disk: ImportStore | undefined;
const backend = { get: async () => disk && structuredClone(disk), put: async (s: ImportStore) => void (disk = structuredClone(s)) };
const reload = () => _setDemoImportsBackend(backend);
beforeEach(() => {
  disk = undefined;
  reload();
});

describe("demo iReal imports (on-device, this browser only)", () => {
  it("imports a playlist, keeps it across reloads, and makes it a setlist", async () => {
    const r = await importLocally(playlist, new Set());
    expect(r.playlist).toBe("My Setlist");
    expect(r.imported.map((s) => [s.title, s.updated])).toEqual([
      ["Song One", false],
      ["Song Two", false],
    ]);
    reload();
    expect((await importedTunes()).map((s) => s.tune.title)).toEqual(["Song One", "Song Two"]);
    expect((await importedSetlists())["My Setlist"]).toEqual(r.imported.map((s) => s.id));
    expect((await importedTune(r.imported[0].id))?.harmony.length).toBeGreaterThan(0);
    expect((await importLocally(playlist, new Set())).imported.every((s) => s.updated)).toBe(true);
  });

  it("never shadows a bundled tune's id", async () => {
    const first = (await importLocally(playlist, new Set())).imported[0].id;
    disk = undefined;
    reload();
    const r = await importLocally(playlist, new Set([...BUNDLED_TUNES.map((t) => t.id), first]));
    expect(r.imported[0].id).toBe(`${first}-ireal`);
  });

  it("deletes only imported tunes and drops emptied setlists", async () => {
    const { imported } = await importLocally(playlist, new Set());
    expect(await removeImported("coop-blues")).toBe(false);
    for (const s of imported) expect(await removeImported(s.id)).toBe(true);
    reload();
    expect(await importedTunes()).toEqual([]);
    expect(await importedSetlists()).toEqual({});
  });

  it("keeps imports for the visit when there's no storage", async () => {
    _setDemoImportsBackend(null);
    await importLocally(playlist, new Set());
    expect(await importedTunes()).toHaveLength(2);
  });

  it("keeps an entered melody across reloads, forgets it when cleared or when its tune is deleted", async () => {
    const notes = [{ at: { bar: 1, beat: 1 }, beats: 2, pitch: "E5" }];
    await saveLocalMelody("coop-blues", notes);
    reload();
    expect(await importedMelody("coop-blues")).toEqual(notes);
    await saveLocalMelody("coop-blues", []);
    expect(await importedMelody("coop-blues")).toBeUndefined();

    const [{ id }] = (await importLocally(playlist, new Set())).imported;
    await saveLocalMelody(id, notes);
    await removeImported(id);
    expect(await importedMelody(id)).toBeUndefined();
  });

  it("an iReal import keeps the melodies entered before it", async () => {
    const notes = [{ at: { bar: 1, beat: 1 }, beats: 2, pitch: "E5" }];
    await saveLocalMelody("coop-blues", notes);
    await importLocally(playlist, new Set());
    reload();
    expect(await importedMelody("coop-blues")).toEqual(notes);
  });

  it("rejects a non-iReal link with the parser's message", async () => {
    await expect(importLocally("https://example.com", new Set())).rejects.toThrow(/iReal Pro link/);
  });
});

describe("demo typed changes (on-device, this browser only)", () => {
  it("keeps typed changes across reloads, next to iReal imports and entered melodies; the same title updates", async () => {
    await importLocally(playlist, new Set());
    const notes = [{ at: { bar: 1, beat: 1 }, beats: 2, pitch: "E5" }];
    await saveLocalMelody("coop-blues", notes);
    const r = await importTypedLocally({ title: "Typed One", text: "Dm7 | G7 | Cmaj7 |" });
    expect(r).toEqual({ playlist: null, imported: [{ id: "typed-typed-one", title: "Typed One", bars: 3, warnings: [], updated: false }] });
    reload();
    expect((await importedTunes()).map((s) => s.tune.title)).toEqual(["Song One", "Song Two", "Typed One"]);
    expect(await importedMelody("coop-blues")).toEqual(notes);
    expect((await importTypedLocally({ title: "Typed One", text: "Dm7 G7 | Cmaj7 |" })).imported[0]).toMatchObject({ bars: 2, updated: true });
    expect(await removeImported("typed-typed-one")).toBe(true);
  });

  it("rejects unreadable chords with the bar and the text", async () => {
    await expect(importTypedLocally({ title: "Bad", text: "Cmaj7 | Hm7 |" })).rejects.toThrow(/bar 2: “Hm7”/);
    expect(await importedTunes()).toEqual([]);
  });
});
