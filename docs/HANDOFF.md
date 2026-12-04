# Handoff (2026-12-05, cleanup plan finished)

## Goal
The code-quality cleanup (`docs/reviews/code-quality-2026-12-02.md`) is finished. The next work is the product: melody import on real hardware, then the v1 plan (`docs/plans/v1-focus.md`).

## Done
- This branch (cac04e7 plus the handoff), the last cleanup split, no behaviour change:
  - `App.tsx` 1033 → 870 lines: `useCoachRouting.ts` (Coach target, the place the player left, passport reviews, the `#coach/<id>` link), `useShareableLink.ts` (opening link, address bar, Share), `components/RejectedMoves.tsx`.
  - theory-core `motif.ts` split into `motif/extract.ts`, `motif/pitch.ts`, `motif/swing.ts`; `motif.ts` re-exports what it exported before.
  - api `explain.ts` split into `explain/client.ts` (the model call) and `explain/cache.ts` (file cache, `keyOf`); `explain.ts` re-exports `MODEL`, `keyOf` and the types.
  - The Hidden Line's marked lines are now 2 in App and 2 in `useShareableLink.ts`; DESIGN.md §1 and `lineFlag.test.ts` say so.
- Earlier cleanup: steps 1 to 3 (#38, #39, archive), step 4 (#41), step 5 (#42), step 6 (#43–#47), step 7 knip blocking (#57).
- Melody import and the one-move-at-a-time panel (#53, #56).

## In progress
- Nothing. Start the next task from a fresh branch off `main`.

## Next 3 steps
1. Try melody import on a real iPad: a Real Book PDF (100 MB or more) and a phone photo; check memory, full-page render and rotation (Itai).
2. The v1 plan (`docs/plans/v1-focus.md`): pick its first item.
3. Melody extras: PDF crop, then in-browser OMR as a pre-fill behind a bar-by-bar check.

## Decisions and why
- `useCoachRouting` clears a move-pinned Coach target in its own `[baseTune]` effect (it used to live in App's new-tune reset): same timing, fewer things App has to know.
- Knip default mode, not `--production`: production mode flags test seams that are legitimate exports.
- No melodies for copyrighted tunes are hosted or bundled; they come from files the user supplies, read on the device only.
- Omit `accept` on the melody file input: iPad Safari greys out `.mxl`. The file kind comes from its bytes.

## Gotchas
- Local `main` can lag `origin/main`; diff against `origin/main` when reviewing a branch.
- Under the full `npm test` or full e2e run, heavy tests time out (harmonyCatcher.catch at 5 s, explain's 12-key test, a Coach e2e spec at 30 s). Each passes alone; close Ableton/Unity and rerun.
- A new export that only its own file uses fails CI (knip): drop the `export`, or tag `/** @public */` if it's reached dynamically.
- The e2e suite runs against `dist-demo`: run `npm run build:demo` before `npx playwright test`.
- Still open with Itai: the Warm club A/B (`exp/warm-band-tone`), the ⚙ counters, PLAN.md vs STATE_OF_THE_UNION as the current-state file.
