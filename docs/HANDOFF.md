# Handoff (2026-12-04, melody import and one-move-at-a-time)

## Goal
Make the first minutes of the app hook people: a way to add the melody to any tune, and a right panel that shows one move at a time so Study fits one screen on a computer and an iPad. Earlier goal, the code-quality cleanup, continues: `docs/reviews/code-quality-2026-12-02.md` has its plan and progress.

## Done
- PR #53 (merged): Study shows one move at a time with a ‹ › pager, "Show all" and arrow keys. The right panel is sticky on md and up, and the lead sheet drops to 2 bars a line on a portrait iPad.
- Same PR, melody entry (`MelodyPanel`): choose a MusicXML (.mxl, .musicxml) or MIDI file, see it on the staff over the chords, then save. Playing it in on keys and typing notation sit underneath.
- Same PR, PDF and photo (`ScorePage`): the page opens beside the entry boxes to copy from. pdf.js is lazy, one page at a time, with zoom and turn. Notes are never read from it.
- Storage: the demo keeps melodies in IndexedDB (`demoImports.ts`); the API has `PUT /tunes/:id/melody`, 403 for original tunes and in demo mode. An iReal re-import keeps a saved melody.
- Research: `docs/research/melody-import-for-lead-sheets.md` (legal position, competitors, why no melodies are hosted).
- Scheduled task `reharm-public-domain-new-year` runs each 1 January and lists newly public-domain standards (the 2027 batch is the 1931 publications).
- Earlier this month: steps 1 to 3 of the cleanup (#38, #39 and the archive move), Catcher 7e/7f (#34), iReal in the demo (#33). See `git log`.

- 2026-12-04, import flow: after importing one iReal chart, the Setlist drawer offers "Add the melody" (`LibraryDrawer` `onAddMelody`, handled in `App.tsx`); it opens that tune in Study with the melody entry open. e2e test in `e2e/moves.spec.ts`. The lead sheet already had its own "Add the melody" button.

## In progress
- Nothing half done. Start the next task from a fresh branch off `main`.

## Next 3 steps
1. Try it on a real iPad: pick a real Real Book PDF (100 MB or more) and a phone photo; check memory, the render of a full page, and rotating the iPad. This was never tested on hardware.
2. Clean the knip findings (about 17 unused exported types, about 10 unused exports, one duplicate export), then make the knip CI job blocking. It is red on every run today but advisory.
3. Resume the cleanup: step 4 (drop `/practice/due`), step 5 (`storage.ts`), then step 6 (split `App.tsx`). Melody extras (PDF crop, in-browser OMR as a pre-fill behind a bar-by-bar check) and the v1 plan (`docs/plans/v1-focus.md`) are the other open tracks.

## Decisions and why
- No melodies for copyrighted tunes are hosted or bundled; they come from files the user supplies, read on the device only. Melodies are copyrightable, chords largely are not. Bundle melodies only for tunes public domain in both the US and life+70 regions.
- Omit `accept` on the file input: iPad Safari greys out `.mxl`. The file kind comes from its bytes.
- PDFs are read by object URL, never copied into memory; one page is drawn at a time under Safari's canvas limit.
- Melody keys are stored in the tune's own key; files are moved into the chart's key (with a "keep the file's key" switch).

## Gotchas
- `apps/api/test/explain.test.ts` ("every bundled tune in 12 keys") times out at 30 s on plain `main` too. It is slow, not broken; raise its timeout or speed it up.
- The e2e suite runs against `dist-demo`: run `npm run build:demo` before `npx playwright test`, or it tests a stale build.
- Playwright fixture `allMoves` defaults to showing every move; `e2e/moves.spec.ts` turns it off to test the pager.
- Still waiting on Itai (from 11-27): the Warm club A/B (`exp/warm-band-tone`) and the ⚙ counters.
