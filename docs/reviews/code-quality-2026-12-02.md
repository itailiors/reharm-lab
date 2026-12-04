# Code quality and maintainability review (2026-12-02)

Scope: whole repo at `b39f30a`. Method: an import graph from `apps/web/src/main.tsx` and the theory-core barrel, a grep of every export by name, and a manual read of routes, repos and docs. Knip could not run (blocked by the permission classifier), so the findings come from grep. The headline findings were re-checked by hand.

**Overall: the codebase is lean.** It has no orphan production files, no unused npm dependencies, no commented-out code and no `if (false)` branches. The debt sits in five places: about 20 dead or test-only exports, duplicated helpers (localStorage, fetch, mod 12, API/web shapes), a few wasteful DB patterns, oversized UI files, and five overlapping planning docs.

Risk scale: **Low** means typecheck and tests prove it safe. **Med** means a behaviour path to check in the browser or demo build. **High** means it touches Itai's data or a migration.

---

## 1. Dead code

| # | Item | Evidence | Why it's unnecessary | Impact | Risk |
|---|---|---|---|---|---|
| 1.1 | `GET /api/tunes/:id/moves` (`apps/api/src/app.ts:81-84`) | No caller in web, e2e or api tests | The web client generates moves locally with theory-core | Removes a route and its surface | Low. Check external scripts first; none were found. |
| 1.2 | Six `*Relations` exports and the `relations` import (`apps/api/src/db/schema.ts:177-197`), plus `TuneRow` (`schema.ts:53`) | No `db.query` anywhere in api | Drizzle relations only serve the relational query API, which the code never uses | About 25 lines; no migration needed (relations are not schema) | Low |
| 1.3 | 8 of the 10 volume aliases in `apps/web/src/audio/mix.ts:94-107` | Only `getBgPianoVolume` and `getPlayerPianoVolume` are imported (`engine.ts:23-24`) | They are leftover aliases from the old single-piano mix (`getPianoVolume` duplicates `getBgPianoVolume`) | 8 exports | Low |
| 1.4 | `levelBand` (`control.ts:34`), `scaleContainsChord` (`scales.ts:175`), `midiToPc` (`voicing.ts:418`) in theory-core | Zero references outside their own file. `levelBand` is also named in `STATE_OF_THE_UNION.md:58` | `midiToPc` is `mod(m, 12)` under another name | 3 exports; update the doc line | Low |
| 1.5 | Web: `pn` (`ChordName.tsx:36`), `isTouchFirst` and `hasWebMidi` (`device/media.ts:32,35`), `ChangesGame` type (`useChangesGame.ts:199`) | 0 importers | — | Small | Low |
| 1.6 | api: `export { normaliseKey }` (`practiceRepo.ts:6`) and `totalBars` (`repo.ts:20`, a one-line alias of `formBars`) | 0 importers / alias | — | Small | Low |
| 1.7 | `RETIRED_GRADING_STORE` cleanup (`coach/gradingMode.ts:81-85`) | One-shot removal of an old localStorage key | Every active browser has already run it | 5 lines | Low (worst case: one stale key stays in localStorage) |
| 1.8 | `videos/scripts/explore.mjs` | Referenced only by its own header | A one-off scouting script | 1 file | Low |

**Test-only exports** (keep the code, drop the export or move the test):
- web: `useControlBus`, `resetSettled`, `splitOnTerm`, `_setDemoImportsBackend`, `SHEET_INKS`, `STAFF_STROKE`, `BUG_REPORT_URL`.
- core: `V1_KEYS`, `toIRealUrl`, `decodeChord`, `categoryEntry`, `ARTICLE_BEFORE_NOTE`.
- These are legitimate test seams, so only drop an export where the test can go through the public API.
- About 110 web and about 85 core exports are used only inside their own file. Removing those `export`s is pure noise reduction and worth doing only alongside a knip run in CI (see §8).

**`apps/api/src/practice/srs.ts`** is a 2-line re-export of theory-core, imported only by `apps/api/test/srs.test.ts`, the only direct test of `scheduleReview` and `gradeAttempt`. Move that test to `packages/theory-core/test` and delete the shim. Risk: low.

## 2. Duplicate logic to consolidate

| # | Duplication | Where | Consolidate into | Risk |
|---|---|---|---|---|
| 2.1 | localStorage: 38 raw `getItem`/`setItem` calls in 22 files, 2 hand-rolled try/catch wrappers, and 2 copies of JSON load/validate/save | `App.tsx:108-130`, `ImprovMode.tsx:51-64`, `ChangesPage.tsx:41-60`, `VoicingsPage.tsx:112-142` | `apps/web/src/storage.ts` with `readJson(key, guard, fallback)` / `writeJson` / `readFlag` | Med: keys must stay byte-identical, or users lose settings. Add a test that lists every key. |
| 2.2 | 4 fetch wrappers, each repeating `reportApiUnreachable` and the error mapping | `library/api.ts:49`, `historyApi.ts:20`, `catches.ts:96`, `DeepDive.tsx:45` | The `call` helper in `api.ts` | Med: `catches.ts` uses `sendBeacon`, so keep that path separate |
| 2.3 | Hand-written `((x % 12) + 12) % 12`, 13 times (12 in web, 1 in `ears/machine.ts:233`) | LeadSheet, lineGeometry, KeyCentreMap, lessonAudio, LessonStepper ×4, stepperKeys, useTapAnswer, playItKeys, ImprovMode, keyboardRows | `mod` from theory-core (already exported via `pitch`) | Low |
| 2.4 | The same circle-of-fifths position calculation | `LeadSheet.tsx:104`, `line/lineGeometry.ts:38` | One helper in theory-core | Low |
| 2.5 | Demo tune summary (`feel` mapped to "Jazz Waltz"/"Medium Swing", plus warnings) and the `TuneSummary` interface, each defined twice | `api/app.ts:56-72` + `db/repo.ts:5` vs `web/library/api.ts:6,66-77` | `summariseTune()` and `TuneSummary` in theory-core | Low |
| 2.6 | `tuneId@Key` parsing | `web/library/practice.ts:99` (`chartId`), `api/app.ts:136` | `parseChartId`/`formatChartId` in theory-core | Low (move ids depend on it, so add a round-trip test) |
| 2.7 | api validation: key regex ×2, input interfaces that copy the zod schemas, `tuneOrNull` ×2 | `catches/routes.ts:8`, `practice/routes.ts:20`, `practiceRepo.ts:7`, `catchRepo.ts:18` | A shared `validation.ts` and `z.infer` | Low |
| 2.8 | Inline `prefers-reduced-motion` matchMedia, 3 times | `App.tsx:356,599`, `ChordMoveSelector.tsx:264` | `device/media.ts` (where `snapshot()` already lives) | Low |

## 3. Unused UI components

None are unreachable. The one judgement call is **The Hidden Line** (`components/line/`, about 10 modules plus 9 tests, `HiddenLine.tsx` = 536 lines). It is gated behind `?line=1` (`lineFlag.ts:13`), so no normal user sees it. It shipped on 2026-12-01 (#36), so it isn't abandoned. **Recommendation:** give it a decision date. Promote it to a toggle or a tab, or delete the folder. A flag-gated feature that sits for weeks rots quietly.

## 4. Overly complex implementations

| File | Lines | Suggested split |
|---|---|---|
| `apps/web/src/App.tsx` | 1125 | 12 `useState` and 9 `useEffect`. Extract `useTuneLibrary`, `useModeRouting`, `useRestoreLastTune` and the prefs block (which collapses once §2.1 exists). Highest-value refactor in the repo. |
| `apps/web/.../ImprovHeatmap.tsx` | 985 | Separate the canvas drawing from the data reduction |
| `CoachPage.tsx` / `CoachDrill.tsx` | 976 / 804 | Move the inline subcomponents (`CoachDrill.tsx:610,732,761`) into their own files |
| `VoicingsPage.tsx` | 955 | 7 components at lines 176 and 795-926 → `voicings/` folder |
| `LessonStepper.tsx` | 605 | 11 `useEffect`. A reducer would make the step machine testable. |
| `packages/theory-core/src/motif.ts` | 1164 | Split into extract / transform / swing |
| `apps/api/src/explain.ts` | 276 | Mixes the facts builder, cache and Anthropic client: split the client from the cache |

Leave `engine.ts` (623), `coach.ts` and the rules files alone: they are long but cohesive.

## 5. Legacy code

Little exists. §1.7 is the only real retirement candidate. The `irealbook://` parser path is a live input. The 3 `TODO(demo-ireal-import)` markers (`api.ts:84`, `demoImports.ts:9`, `LibraryDrawer.tsx:121`) refer to work that #33 shipped: check them, then resolve or delete them.

## 6. Redundant DB queries / API calls

| # | Issue | Fix | Risk |
|---|---|---|---|
| 6.1 | `/practice/due` runs a full `progressSummary` (loads every attempt and review, unbounded) just to return `.due`. Its only caller is `useChangesProgress.ts:41` (`fetchEarDue`). The `/progress` payload the web already loads through `progressStore` contains `due`. | Read `due` from `progressStore`; delete `fetchDue`/`fetchEarDue` and the `/due` route. Also route `useDrillSession.ts:117` through the store. | Med: check the demo build (`demoHistory.json`) path still feeds `due` |
| 6.2 | `listTunes` / `listSetlists` filter all memberships once per row in JS (O(n·m)) | Group into a `Map` once | Low |
| 6.3 | First-run seed calls `upsertTune` per bundled tune, and each call runs a full `persist()` (export plus file write) | Wrap in `repo.batch(..., save=false)` plus one persist, as the import route does | Low (first run only, so small gain) |
| 6.4 | `deleteTune` does a SELECT then a DELETE; `/health` runs `countTunes` on every poll | Use `.returning()`; make health a constant or cache the count | Low |
| 6.5 | Each coach attempt costs 3 reads, 2 writes and a full-DB persist | Persist on a debounce or at session close | **High**: the persist cadence protects real practice history. Only do this with a crash-safety test. |

## 7. Abandoned or disconnected files

| Item | Recommendation |
|---|---|
| `reports/Reharm Lab learning UX plan.md` (52 KB) and `research_notes/` (5 files, about 207 KB) | Source material for the finished learn-UX plan. Move them to `docs/archive/` and fix the links in `docs/plans/learn-ux-spec.md:5` and `PLAN.md:3`. |
| `PROGRESS.md` (72 KB) | The commit log for finished phases 2–6. Archive it. |
| `docs/research/drill-session.md`, `voicings-tab.md` | Already implemented. Archive them. |
| `docs/taste.md` | Unreferenced; link it from `DESIGN.md` or merge it in |
| `docs/SEO.md` | Belongs to the external SEO project. Keep it or move it out. |
| `.claude/hooks/guard-real-db.test.mjs` | Runs in neither `npm test` nor CI. **Wire it into CI**: this hook protects the real database. |

**Doc sprawl:** PLAN.md (44 KB), `docs/plans/mvp-release.md` (the actual current track), `STATE_OF_THE_UNION.md` (39 KB), `HANDOFF.md` (stale since 11-23) and PROGRESS.md overlap. CLAUDE.md §0/§2 also copies STATE_OF_THE_UNION, and README §6 copies its command list. Keep one current-state pointer (PLAN.md with its finished phases archived), STATE_OF_THE_UNION as the reference, and HANDOFF as the session log.

## 8. Other tech-debt items

- `tsx` is used by `apps/web/scripts/gen-demo-history.ts` but isn't declared in `apps/web` (it works through hoisting). Declare it.
- fast-check version spread: `^4.1.1` (core, api) vs `^4.10.2` (web). Align them.
- Columns written but never read: `tunes.feel`, `tunes.tempo`, `tunes.createdAt`, `setlists.createdAt`. The `source` enum values `musicxml` and `manual` are never produced. **Leave them for now.** Dropping them needs a migration on Itai's real database, and `feel`/`tempo` will be wanted once the library UI shows them.
- Add **knip** to CI (`knip --production` as a non-blocking job first), so dead exports don't come back after this cleanup.
  - **Done**: `knip.json` names the entry points (scripts, hooks, e2e, videos), `npm run knip` runs a pinned `knip@6.50.0` (no lockfile change), and CI has an advisory job. First report: no unused files; 107 unused exports and 17 types (web 100, api 23, core 1); `tsx` used but undeclared in `apps/api`; `SWING_SKIP`/`DEFAULT_SWING` duplicate export in `band.ts`. Trim those, then make the job blocking.
  - **Done (2026-12-04)**: CI and `npm run knip` use knip's default mode, not `--production`, so exports used only by tests count as used. Its findings are fixed, and knip is a step of the required "Typecheck, test, build" job, so it blocks merges.

---

## Recommended cleanup plan (one PR each, in order)

Progress:
- **Step 1 done** (#38).
- **Step 3 done**: the docs are archived in `docs/archive/`, the guard-hook tests run in `npm test` and CI, and HANDOFF.md is regenerated. The PLAN.md / STATE_OF_THE_UNION merge is still open: it needs Itai's call on which file stays the current-state pointer.
- **Step 2 done**: `mod`, `splitTransposedId`/`transposedId`, `bundledTuneSummary`/`TuneSummary` in theory-core; `apps/api/src/validation.ts`; `prefersReducedMotion`; grouped list queries; the seed saved once; `deleteTune` via `returning()`.
- **Step 4 done** (#41) and **step 5 done** (#42).
- **Step 6 done**: #43–#47 (tune on the stand, mode routing, the Coach, Voicings and heatmap splits, the lesson-stepper reducer). Then on 2026-12-05: App.tsx 1033 → 870 lines (`useCoachRouting`, `useShareableLink`, `RejectedMoves`; the Hidden Line's marked lines are now 2 in App and 2 in `useShareableLink.ts`, DESIGN.md §1), `motif.ts` split into `motif/`, and `explain.ts` split into client and cache.
- **Step 7**: knip blocks merges (#57). The Hidden Line decision is still open.
- Left as they are on purpose:
  - **§2.4 (fifths).** DESIGN.md §1 forbids edits to LeadSheet.tsx for the Hidden Line, and `lineGeometry.test.ts` pins the copy.
  - **§2.7 z.infer.** The input interfaces stay as they are, because `gradedBy`/`byEar` have defaults.
  - **§6.4 /health count.**

1. **Pure deletions** (§1.1–1.8, srs shim): about 1 hour. Check: typecheck and test.
2. **Small consolidations** (§2.3–2.8, §6.2–6.4): mechanical. Check: typecheck, test, and the golden test unchanged.
3. **Doc archive** (§7): move files, fix links, regenerate HANDOFF. Wire `test:hooks` into CI.
4. **`/due` removal** (§6.1): verify Changes progress in both the dev app (read-only) and the demo build.
5. **storage.ts + fetch consolidation** (§2.1–2.2): add a key-inventory test first.
6. **App.tsx hook extraction**, then the other big-file splits (§4), one file per PR. Run `/code-review medium` on each.
7. **Hidden Line decision** (§3) and **knip in CI** (§8).

Out of scope or deliberately kept: `generateMoves`→`…Traced` wrapping, PROOFS vs `transposeInvariance.test.ts` overlap (each covers different inputs), drizzle migrations, `demo.gif`, `og-card.html` (a hard stop per PLAN.md), `sitemap.xml`.
