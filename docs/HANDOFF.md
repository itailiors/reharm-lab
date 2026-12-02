# Handoff (2026-12-02, code-quality cleanup)

## Goal
Simplify the codebase without changing behaviour. The full review (findings, evidence, risk and a 7-step plan) is `docs/reviews/code-quality-2026-12-02.md`; its "Progress" line says which steps are done.

## State of main (since the last handoff, 2026-11-23)
- Harmony Catcher 7e/7f landed: the catches table, the passport's "Your vocabulary" panel and the PROOFS entry (#34).
- iReal links import in the static demo and are kept in this browser only (#33). Reharm Daily bridge (#31).
- The Hidden Line, a guide-tone line over the lead sheet, sits behind `?line=1` (#36). DESIGN.md §1 forbids edits to LeadSheet.tsx for it.
- Research rule pack (#37): 5 rules with melody gates and provenance, RULES is now 22. Pack moves never outrank core rules.
- Sessions default to Sonnet (#35).

## Done this session
- #38 (6be1a8f), step 1, pure deletions: the unused `/tunes/:id/moves` route, the Drizzle relations, dead exports in core and web, the `srs.ts` shim (its test moved to theory-core `scheduler.test.ts`), and `videos/scripts/explore.mjs`.
- #39, step 2, consolidations:
  - `mod` replaces hand-written mod 12;
  - `splitTransposedId` / `transposedId` and `bundledTuneSummary` / `TuneSummary` live in theory-core;
  - api `validation.ts`;
  - `prefersReducedMotion()`;
  - grouped list queries, a seed that saves once, `deleteTune` via `returning()`.
- This branch, step 3:
  - `reports/`, `research_notes/`, `PROGRESS.md`, `docs/research/drill-session.md` and `voicings-tab.md` moved to `docs/archive/` (with a README index); links fixed;
  - `npm test` now also runs the guard-hook tests (`test:hooks`), so CI runs them.
- Checks: typecheck clean; tests 1502 core, 53 api, 349 web, 32 hook.

## Next 3 steps (from the review plan)
1. Step 4, drop `/practice/due`: useChangesProgress reads `due` from progressStore (it already loads /progress). Route `useDrillSession.ts:117` through the store too. Verify Changes progress in the demo build (demoHistory.json path).
2. Step 5, `apps/web/src/storage.ts` (readJson / writeJson / readFlag) for the 38 raw localStorage calls, and fold the 4 fetch wrappers into `call` in `library/api.ts`. Write a key-inventory test first: keys must stay byte-identical. Keep catches' sendBeacon path separate.
3. Step 6, split App.tsx (1125 lines): `useTuneLibrary`, `useModeRouting`, `useRestoreLastTune`. Then the Coach, Voicings and Heatmap pages, one file per PR, with `/code-review medium` on each.

## Decisions + why
- The LeadSheet/lineGeometry circle-of-fifths duplicate stays: DESIGN.md §1, and `lineGeometry.test.ts` pins the copy.
- The unread DB columns (feel, tempo, createdAt) stay: dropping them needs a migration on the real database, and the library UI may want them.
- The persist-per-coach-attempt cadence stays: it protects real practice history.
- The API's `--demo` `/tunes` now uses the static demo's labels ("original", "public domain").

## Gotchas
- Knip was blocked by the permission classifier, so dead-code findings come from grep. Step 7 proposes knip in CI.
- When stacking a branch on an unmerged squash PR, rebase with `git rebase --onto origin/main <old tip>` after it merges.
- Still waiting on Itai (from 11-27): the Warm club A/B (`exp/warm-band-tone`) and the ⚙ counters.
