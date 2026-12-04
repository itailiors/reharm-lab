# Handoff (2026-12-04, knip clean and blocking)

## Goal
Code-quality cleanup (`docs/reviews/code-quality-2026-12-02.md` has the plan and progress), alongside the melody-import track (make the first minutes hook people).

## Done
- This branch (`chore/knip-clean`): knip runs in default mode (`npm run knip`, no `--production`, so exports used only by tests count as used) and exits clean. It is a step of the required "Typecheck, test, build" job, so it now blocks merges; the separate advisory job is gone.
  - 51 exports and types used only inside their own file lost `export`; `loadSource` (melodyFile.ts) and `useControlBus` (controlBus.ts) were deleted as dead.
  - `SWING_SKIP` removed; `DEFAULT_SWING = 2 / 3` is the one name.
  - `fast-check` removed from `apps/api` (never imported). `knip.json` ignores ffmpeg/ffprobe binaries and `playwright` (video scripts).
  - `currentDbFile` stays exported with `@public`: `app.ts` reaches it through a dynamic import knip can't follow.
- PR #53, #56: one-move-at-a-time Study panel, melody entry (MusicXML/MIDI file, PDF/photo page beside the entry, typed), "Add the melody" offered after an iReal import. See `git log`.
- Earlier: cleanup steps 1 to 3 (#38, #39, archive move), Catcher 7e/7f (#34), iReal in the demo (#33).

## In progress
- Nothing half done. Start the next task from a fresh branch off `main`.

## Next 3 steps
1. Try melody import on a real iPad: a Real Book PDF (100 MB or more) and a phone photo; check memory, full-page render and rotation. Never tested on hardware (Itai).
2. Resume the cleanup: step 4 (drop `/practice/due`), step 5 (`storage.ts`), then step 6 (split `App.tsx`).
3. Melody extras (PDF crop, in-browser OMR as a pre-fill behind a bar-by-bar check) or the v1 plan (`docs/plans/v1-focus.md`).

## Decisions and why
- Knip default mode, not `--production`: production mode flagged ~110 exports, mostly test seams that are legitimate exports.
- Knip runs inside the required job rather than as its own required check, so branch protection needed no change.
- No melodies for copyrighted tunes are hosted or bundled; they come from files the user supplies, read on the device only. Bundle melodies only for tunes public domain in both the US and life+70 regions.
- Omit `accept` on the file input: iPad Safari greys out `.mxl`. The file kind comes from its bytes.
- PDFs are read by object URL, one page drawn at a time under Safari's canvas limit.
- Melody keys are stored in the tune's own key; files are moved into the chart's key (with a "keep the file's key" switch).

## Gotchas
- A new export that only its own file uses now fails CI: drop the `export`, or tag `/** @public */` if it's reached dynamically.
- Under RAM pressure (Ableton and Unity open) heavy theory-core property tests (harmonyCatcher.catch, the X-ray proof, density caps, step cues) hit the 5 s timeout; they pass with `--testTimeout=120000`. Knip can also crash with "Array buffer allocation failed". Close the heavy apps and rerun.
- `apps/api/test/explain.test.ts` ("every bundled tune in 12 keys") can time out at 30 s; slow, not broken.
- The e2e suite runs against `dist-demo`: run `npm run build:demo` before `npx playwright test`.
- Playwright fixture `allMoves` defaults to showing every move; `e2e/moves.spec.ts` turns it off to test the pager.
- Still waiting on Itai (from 11-27): the Warm club A/B (`exp/warm-band-tone`) and the ⚙ counters.
