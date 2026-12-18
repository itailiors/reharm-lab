import { bundledTuneSummary, ChartTextError, chroma, formBars, generateMoves, IRealParseError, KEYS, parseIRealUrl, parseTypedChart, BUNDLED_TUNES, splitTransposedId, transposeTune, withMelody, type Tune } from "@reharm/theory-core";
import { findBundledTune } from "@reharm/theory-core/subsheet";
import { chartBody, issues, melodyBody } from "./validation";
import { getConnInfo } from "@hono/node-server/conninfo";
import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { demoExplain, loadDemoExplanations, DEMO_EXPLANATIONS_FILE } from "./demo";
import { DEV, explainMove, ExplainError, MODEL } from "./explain";
import { checkPage, MAX_PAGE_BYTES, readChart, ReadError, type ReadDeps } from "./readChart";
import { callCostUsd, ReadQuota, type QuotaOptions } from "./readQuota";
import { catchRoutes } from "./catches/routes";
import { practiceRoutes } from "./practice/routes";

export interface AppOptions {
  /** Read-only public demo: only the demo tune, no writes, no Anthropic calls. */
  demo: boolean;
  /** SQLite file (ignored in demo mode). */
  dbFile?: string;
  /** Pre-generated Deep Dives for demo mode. */
  demoExplanationsFile?: string;
  /** The chord reader (POST /read-chart); defaults to library mode only, with the default limits and no saved spend. */
  reader?: Partial<ReaderOptions>;
}

interface ReaderOptions {
  /**
   * Serve the reader in demo mode too, to `origins` (the hosted reader the static demo calls). The one
   * exception to "demo spends nothing": the model only transcribes what is printed, and the limits hold.
   */
  public: boolean;
  /** Origins allowed to call it from a browser, such as https://itailiors.github.io. */
  origins: string[];
  quota: QuotaOptions;
  /** Whether the usage file is on a mounted volume (`onVolume`); false shows as "ephemeral" in /health. */
  usageOnVolume?: boolean | null;
  /** Tests pass a stub client. */
  deps?: Pick<ReadDeps, "client">;
}

const DEFAULT_QUOTA: QuotaOptions = { perVisitorPerDay: 30, monthlyUsd: 5 };

/** Who sent the request, for the daily limit: the address a proxy in front reports, else the socket's. Held in memory only. */
function visitorOf(c: Context): string {
  const forwarded = c.req.header("cf-connecting-ip") ?? c.req.header("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  try {
    return getConnInfo(c).remote.address ?? "unknown";
  } catch {
    return "unknown"; // not served by the Node adapter (tests)
  }
}

/**
 * Builds the API. Library mode opens the SQLite database; demo mode never touches
 * the database or the Anthropic API, so public traffic can't write data or spend money.
 */
export async function createApp(opts: AppOptions) {
  const app = new Hono().basePath("/api");

  const db = opts.demo ? null : await import("./db/client").then(async (m) => (await m.openDb(opts.dbFile), m));
  const repo = opts.demo ? null : await import("./db/repo");
  if (repo && repo.countTunes() === 0) repo.batch(() => BUNDLED_TUNES.forEach((t) => repo.upsertTune(t, {}, false))); // first run: seed the bundled tunes, saved once
  const demoFile = opts.demo ? loadDemoExplanations(opts.demoExplanationsFile ?? DEMO_EXPLANATIONS_FILE) : null;

  // The bundled tunes are always available, even in a library seeded before they were added.
  const bundled = (id: string) => findBundledTune(id) ?? null;
  const getTune = (id: string): Tune | null => (repo?.getTune(id) ?? null) ?? bundled(id);

  const reader: ReaderOptions = { public: false, origins: [], ...opts.reader, quota: { ...DEFAULT_QUOTA, ...opts.reader?.quota } };
  const readerOn = !opts.demo || reader.public;
  const quota = new ReadQuota(reader.quota);
  // a browser on another origin (the static demo) may call only the reader, and only from the listed origins
  if (reader.public && reader.origins.length) {
    app.use("/read-chart", cors({ origin: reader.origins, allowMethods: ["POST", "OPTIONS"], maxAge: 86400 }));
  }

  // demo mode is read-only: every write is refused up front
  if (opts.demo) {
    app.use("*", async (c, next) => {
      const isWrite = !["GET", "HEAD", "OPTIONS"].includes(c.req.method);
      if (isWrite && !c.req.path.endsWith("/explain") && !(readerOn && c.req.path.endsWith("/read-chart"))) {
        return c.json({ error: "This is a read-only demo. Clone the repo to import tunes and save practice history." }, 403);
      }
      await next();
    });
  }

  app.get("/health", (c) =>
    c.json({
      ok: true,
      demo: opts.demo,
      model: opts.demo ? null : MODEL,
      anthropicKey: opts.demo && !readerOn ? "unused" : process.env.ANTHROPIC_API_KEY ? "set" : "missing",
      reader: readerOn ? "on" : "off",
      // the monthly budget's file. Anything but "saved" on a host means a restart or redeploy resets the cap:
      // "not saved" (can't write it) or "ephemeral" (written to the container's own disk, no volume mounted)
      readerUsage: readerOn ? (quota.usage === "saved" && reader.usageOnVolume === false ? "ephemeral" : quota.usage) : undefined,
      tunes: repo ? repo.countTunes() : 1,
      demoExplanations: opts.demo ? (demoFile ? `${Object.keys(demoFile.explanations).length} (${demoFile.source})` : "engine text only") : undefined,
    }),
  );

  // ── library ──
  app.get("/tunes", (c) => c.json(repo ? repo.listTunes() : BUNDLED_TUNES.map((t) => bundledTuneSummary(t))));

  app.get("/tunes/:id", (c) => {
    const tune = getTune(c.req.param("id"));
    return tune ? c.json(tune) : c.json({ error: "not found" }, 404);
  });

  app.get("/setlists", (c) => c.json(repo ? repo.listSetlists() : []));

  if (repo) {
    app.delete("/tunes/:id", (c) => (repo.deleteTune(c.req.param("id")) ? c.json({ ok: true }) : c.json({ error: "not found" }, 404)));

    /**
     * PUT /api/tunes/:id/melody { notes }
     * Saves the melody a player entered (typed, played in or read from a MIDI file) on the tune, in the
     * key the chart is stored in, and recomputes how much of the form it covers. An empty list clears it.
     * The chords are never touched. Returns the tune.
     */
    app.put("/tunes/:id/melody", async (c) => {
      const tune = getTune(c.req.param("id"));
      if (!tune) return c.json({ error: "not found" }, 404);
      if (tune.rights?.kind === "original") return c.json({ error: "this tune's melody is part of the app and can't be replaced" }, 403);
      const body = melodyBody.safeParse(await c.req.json().catch(() => null));
      if (!body.success) return c.json({ error: issues(body.error) }, 400);
      const next = withMelody(tune, body.data.notes);
      repo.saveTuneData(next);
      return c.json(next);
    });

    /**
     * POST /api/import/ireal { url }
     * Parses an irealb:// or irealbook:// link (one song or a whole playlist), saves every song,
     * and turns a playlist into a setlist. Re-importing the same song updates it in place.
     */
    app.post("/import/ireal", async (c) => {
      const body = await c.req.json<{ url?: string }>().catch(() => ({}) as { url?: string });
      if (!body.url?.trim()) return c.json({ error: "Paste an iReal Pro link first." }, 400);
      let parsed;
      try {
        parsed = parseIRealUrl(body.url);
      } catch (err) {
        if (err instanceof IRealParseError) return c.json({ error: err.message }, 422);
        console.error("[import] unexpected parser error", err);
        return c.json({ error: "Couldn't read that link. See the API console for details." }, 422);
      }
      const imported = repo.batch(() => {
        const seen = new Map<string, number>();
        const out = parsed.songs.map(({ tune, style, warnings }) => {
          // two different songs with the same title + composer in one playlist get distinct ids
          const n = (seen.get(tune.id) ?? 0) + 1;
          seen.set(tune.id, n);
          const id = n > 1 ? `${tune.id}-${n}` : tune.id;
          const old = repo.getTune(id);
          const existed = !!old;
          // a re-import refreshes the chords, but never throws away a melody the player entered
          const kept = old && old.melody.length > 0 ? { melody: old.melody, melodyCoverage: old.melodyCoverage } : {};
          repo.upsertTune({ ...tune, id, ...kept }, { style, warnings }, false);
          return { id, title: tune.title, bars: formBars(tune), warnings, updated: existed };
        });
        if (parsed.playlist) repo.saveSetlist(parsed.playlist, out.map((s) => s.id), false);
        return out;
      });
      return c.json({ playlist: parsed.playlist, imported });
    });

    /**
     * POST /api/import/chart { title, text }
     * Changes typed on the front door ("Am7 | D7 | Gmaj7 |"), for people without iReal Pro. Saved as
     * `typed-<title>`; typing the same title again updates it in place and keeps an entered melody.
     */
    app.post("/import/chart", async (c) => {
      const body = chartBody.safeParse(await c.req.json().catch(() => null));
      if (!body.success) return c.json({ error: issues(body.error) }, 400);
      let song;
      try {
        song = parseTypedChart(body.data);
      } catch (err) {
        if (err instanceof ChartTextError) return c.json({ error: err.message }, 422);
        throw err;
      }
      const { tune, style, warnings } = song;
      const old = repo.getTune(tune.id);
      const kept = old && old.melody.length > 0 ? { melody: old.melody, melodyCoverage: old.melodyCoverage } : {};
      repo.upsertTune({ ...tune, ...kept }, { style, warnings });
      return c.json({ playlist: null, imported: [{ id: tune.id, title: tune.title, bars: formBars(tune), warnings, updated: !!old }] });
    });
  }

  /**
   * POST /api/explain { tuneId, moveId, fresh? }
   * `tuneId` may carry a key, `coop-blues@Db` (what the web app's global key change
   * produces): the tune is transposed first, so the facts, and so the explanation, are in
   * the key the user is looking at. Each key caches separately (the facts differ).
   * Library mode: recomputes the move, asks Claude, caches by hash(prompt version, model, facts).
   * Demo mode: serves the pre-generated file (or the engine's own text). Never calls Anthropic.
   */
  app.post("/explain", async (c) => {
    const body = await c.req.json<{ tuneId?: string; moveId?: string; fresh?: boolean }>().catch(() => ({}) as Record<string, never>);
    if (!body.tuneId || !body.moveId) return c.json({ error: "tuneId and moveId are required" }, 400);
    const { baseId, key } = splitTransposedId(body.tuneId);
    if (key !== undefined && !(KEYS as readonly string[]).includes(key)) return c.json({ error: `unknown key "${key}"` }, 400);
    const base = getTune(baseId);
    const tune = base && key && chroma(key) !== chroma(base.key.tonic) ? transposeTune(base, key) : base;
    const move = tune && generateMoves(tune).accepted.find((m) => m.id === body.moveId);
    if (!tune || !move) return c.json({ error: "move not found" }, 404);
    // the pre-written file belongs to one tune; move ids are positional, so other tunes get the engine's text
    if (opts.demo) return c.json(demoExplain(demoFile, move, tune !== base || base.id !== demoFile?.tuneId));
    try {
      return c.json(await explainMove(tune, move, { fresh: !!body.fresh }));
    } catch (err) {
      if (err instanceof ExplainError) return c.json({ error: err.message, code: err.code }, err.status);
      console.error("[explain] unexpected error", err);
      return c.json({ error: "Unexpected server error. See the API console." }, 502);
    }
  });

  /**
   * POST /api/read-chart, body: the page's bytes (a PDF or a picture).
   * Reads its chord symbols with a vision model and returns them bar by bar for the player to check
   * (`readChart.ts`). The page is neither stored nor logged. Library mode, or a demo started with the
   * reader public (the hosted reader). Limited per visitor per day and by a monthly budget (`readQuota.ts`).
   */
  if (readerOn) {
    const tooBig = `That file is over ${MAX_PAGE_BYTES / 1024 / 1024} MB. Try a smaller photo or a single page.`;
    app.post("/read-chart", bodyLimit({ maxSize: MAX_PAGE_BYTES, onError: (c) => c.json({ error: tooBig }, 413) }), async (c) => {
      const visitor = visitorOf(c);
      let taken = false;
      let charged = false;
      try {
        const page = new Uint8Array(await c.req.arrayBuffer());
        checkPage(page); // a file the reader can't take costs the visitor nothing
        const refused = quota.take(visitor);
        if (refused) return c.json({ error: refused.message, code: refused.reason }, 429);
        taken = true;
        return c.json(
          await readChart(page, {
            ...reader.deps,
            log: DEV ? (l) => console.log(l) : undefined,
            onCall: (model, usage) => {
              charged = true;
              quota.spent(callCostUsd(model, usage));
            },
          }),
        );
      } catch (err) {
        if (err instanceof ReadError) return c.json({ error: err.message }, err.status);
        console.error("[read-chart] unexpected error", err instanceof Error ? err.message : err);
        return c.json({ error: "Unexpected server error. See the API console." }, 502);
      } finally {
        if (taken) quota.done(visitor, charged);
      }
    });
  }

  app.route("/practice", practiceRoutes({ enabled: !opts.demo }));
  app.route("/catches", catchRoutes({ enabled: !opts.demo }));

  return { app, dbFile: db?.currentDbFile() ?? undefined };
}
