---
paths:
  - "apps/api/**"
---

# API rules

- **Explain endpoint.** `/api/explain` recomputes the move and sends Claude only `buildFacts(tune, move)`. Claude writes prose only (`{summary, deepDive, recreateRule}`, Zod structured output), keeping the facts' spelling.
  - Model `claude-opus-5-5` (env `EXPLAIN_MODEL`), `output_config {effort: "medium", format}`, `betas ["server-side-fallback-2026-07-01"]`, `fallbacks: "default"`, `cache_control` on the system prompt.
  - Bump `PROMPT_VERSION` when the prompt changes. A transposed id `base@Key` is transposed server-side.
- **Chord reader.** `POST /api/read-chart` takes a page's raw bytes (PDF, PNG, JPEG, GIF, WebP; 10 MB) and returns `{title, tonic, minor, meter, bars, unsure, notes}` for Type the changes (`TypeChanges.tsx`, via `pageText()`) to fill (`readChart.ts`). Chords are checked with that box's own `parseTypedChord`.
  - The model transcribes printed bars with their repeat signs and endings; `playingOrder()` writes the repeats out, and `tidyBar()` fixes font spellings. The model never decides the form or fills in a chord from memory.
  - Haiku 5.5 first. Sonnet 5.5 (with `fallbacks: "default"`) when the image is under 600 px wide, a chord can't be parsed, or Haiku marks more than 2 bars unsure.
  - The page is never stored or logged; logs carry token counts only.
  - Limits (`readQuota.ts`): `READ_PAGES_PER_VISITOR_DAY` (30, in memory) and `READ_MONTHLY_USD` ($5, estimated from token usage, kept in `READ_USAGE_FILE`, default `data/read-usage.json`).
  - Off in `--demo` unless `READ_CHART_PUBLIC=true`, which also turns on CORS for `READ_CHART_ORIGINS` (default `https://itailiors.github.io`). The per-visitor limit trusts `x-forwarded-for`, so the monthly cap and the Console spending limit are the real stops.
  - Hosting: `apps/api/Dockerfile` + `fly.toml`, steps in `docs/deploy-reader.md`. The usage file is written at start; `/api/health` `readerUsage` is `saved` only on a mounted volume (`ephemeral` = a redeploy resets the cap, `not saved` = unwritable).
  - Test it on a scratch database. Test pages are copyrighted: never commit them. The scored set and runner are in the handoff.
- **Database:** SQLite through Drizzle on **sql.js** (never native drivers).
  - `persist()` writes only to the file passed to `openDb()`.
  - A schema change requires `npm run db:generate -w @reharm/api` and committing `drizzle/`.
  - Tests use temp databases behind the `REHARM_DB` sentinel.
- **Practice history:**
  - The **server** grades and schedules SM-2 per `(ruleId, keyTonic)`; the client sends `chartId(tuneId)`.
  - Sessions close on `pagehide` via `sendBeacon`.
- **Demo mode spends nothing and writes nothing.** API `--demo`: no database, 403 on writes, `/practice` returns 404. The exception is the public chord reader, above.
- **Process gotcha.** Stopping a background `npx tsx` task can leave its child `node` process orphaned, still holding port 8787.
  - Find it with `netstat -ano | grep :8787`, then check its command line with `Get-CimInstance Win32_Process`.
  - A command line without `watch` is a temporary server, and safe to kill. The `api` preview runs under `tsx watch`; leave that one.
- **End-to-end checks against a scratch database:** take a `sha256sum` of the real database, copy it to the scratchpad, stop the `api` preview, and run a temporary API with `REHARM_DB=<scratch copy> npx tsx src/index.ts` from `apps/api`. When finished, kill it, restart the `api` preview, and re-check the checksum. A read-only check of the real database: `curl -s localhost:8787/api/practice/progress`.
- **Windows:** don't use `VAR=x cmd` inside npm scripts; use flags (`--demo`) or Vite mode files (`--mode demo`).
