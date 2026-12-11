# Handoff (2026-12-11, v1 item 5: "Today's reharm")

## Goal
Work through the v1 plan (`docs/plans/v1-focus.md`) in order: make the reharm dial the hook. Melody import on real hardware is still waiting on Itai.

## Done
- v1 items 1, 2, 3, 4, 6, 7 and 9 are on main (see git log: #59, #64, #65, #71, #63, #68, #66). Item 5 is on this branch.
- Item 5: a "☀ Today's reharm" pill in the Study toolbar, before the Daily pill (`daily/TodaysReharmPill.tsx`, pure pick in `daily/todaysReharm.ts`). One move a day from the engine's accepted moves up to L3 on the three bundled tunes, seeded by `localPuzzleNumber`, never the same move two days running. It is a plain link `?tune=&level=&move=&play=1`, so Study opens on the move with the ▶ prompt (and skips the hero). The "Today's reharm" GoatCounter event now belongs to this pill; the Daily hub links send "Reharm Daily link".
- Item 4: once the hero demo has been heard, its card offers "Try it on a tune you know" (`HeroDemoCard.tsx`, `onImport` wired in `App.tsx`). It closes the card, marks the hero seen (`reharm.hero`) and opens the setlist with the iReal import box focused. The import box says "Chords only: the melody check applies once a melody is added." The `TODO(demo-ireal-import)` markers are gone; `mvp-release.md` 11b is settled as "kept".
- Earlier: PDF crop and in-browser OMR (#60), melody import and the one-move-at-a-time panel (#53, #56), code-quality cleanup steps 1 to 7, CLAUDE.md trim into path-scoped rules (#69).

## In progress
- Nothing. Open PR #70 (SUB SHEET bridge) is separate from this plan.

## Next 3 steps
1. v1 item 8, share: the listen link already opens on a Play prompt (`play=1`), so check what is left; the auto-captioned before/after clip for r/jazzpiano and Shorts (`mvp-release.md` item 13).
2. The P0 hygiene in `mvp-release.md` (licences and credits, Catcher beta label, feedback channel, accuracy pass, hardware checks), then tag v1.0.0.
3. Try "Read the notes" on an iPad (Itai): a Real Book PDF (100 MB or more) and a phone photo; check memory, speed, the 13 MB wasm. Then mirror the model files and `copista-meta.json` to a repo you control and change `BASE` in `src/omr/reader.ts`.

## Decisions and why
- The import prompt sits on the hero card's finished state, not under the unplayed card, so it doesn't compete with the first thing you hear. Skip or the dial first means it never shows; the setlist button stays the other way in.
- Imported charts stay chords only and in the visitor's browser (IndexedDB); no hosted melodies. Omit `accept` on the melody file input: iPad Safari greys out `.mxl`.

## Gotchas
- First-run hints are capped at 22 words (`chipText.test.ts`); the hero card text is not a hint, so it is not capped.
- Changing hint copy also means updating `e2e/learn.spec.ts`.
- Local `main` can lag `origin/main`; diff against `origin/main` when reviewing a branch.
- Under the full `npm test` or e2e run, heavy tests can time out; each passes alone. Close Ableton/Unity and rerun.
- A new export only its own file uses fails CI (knip).
- The e2e suite runs against `dist-demo`: `npm run build:demo` first.
- The `web` dev preview without the API shows "Can't reach the Reharm Lab API" and the setlist is paused; verify the library in `web-demo-build`.
- Vendored `src/omr/copisteria/` is ignored by knip; don't refactor it.
- Still open with Itai: the ⚙ counters.
- `PLAN.md` and `docs/STATE_OF_THE_UNION.md` are reference and history; the plans are `docs/plans/mvp-release.md` and `docs/plans/v1-focus.md`.
