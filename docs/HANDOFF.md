# Handoff (2026-12-12, v1 plan items 1-9 done)

## Goal
Work through the v1 plan (`docs/plans/v1-focus.md`) in order: make the reharm dial the hook. Melody import on real hardware is still waiting on Itai.

## Done
- v1 items 1 to 5, 7 and 9 on main (#59, #64, #65, #71, #72, #68, #66): draggable dial, Study and Coach first with "More tools", hero demo, iReal import offer, "Today's reharm" pill, GoatCounter events, doc fixes.
- v1 item 6 ("Drill it in 12 keys" on the move card) was already on main as #63; the plan was stale. Marked done in 023f36a (docs only, no code changed).
- v1 item 8 (share clip), screen-capture route chosen by Itai: `videos/scripts/15-share-before-after.mjs` (hero demo, captions follow the band's passes; desktop and `VERTICAL=1`), `HEADED` option in `lib.mjs`, `frames.mjs` now creates `videos/shots`. Docs in `videos/PLAN.md`. Clips are git-ignored.
- Earlier: PDF crop and in-browser OMR (#60), jazz research notes (#61), code-quality cleanup (#38 to #58).

## In progress
- Nothing. Open PR "SUB SHEET bridge" (`claude/subsheet-lab-bridge`) is a separate task, not this plan.

## Next 3 steps
1. Itai: record the sound take of the share clip (`HEADED=1 node videos/scripts/15-share-before-after.mjs`, OBS window capture; `VERTICAL=1` for Shorts), then post per `mvp-release.md` item 13.
2. P0 hygiene in `docs/plans/mvp-release.md`: licences and credits, Catcher beta label, feedback channel, accuracy pass, release hygiene, hardware checks. Then tag v1.0.0.
3. Try "Read the notes" on an iPad (Itai): a Real Book PDF (100 MB or more) and a phone photo; check memory, speed, the 13 MB wasm. Then mirror the model files and `copista-meta.json` to a repo you control and change `BASE` in `src/omr/reader.ts`.

## Decisions and why
- No melodies for copyrighted tunes are hosted or bundled; they come from files the user supplies, read on the device only.
- Omit `accept` on the melody file input: iPad Safari greys out `.mxl`.

## Gotchas
- Plan files can lag the code: grep `git log -S` before building a step (item 6 was already shipped).
- First-run hints are capped at 22 words (`chipText.test.ts`); changing hint copy also means updating `e2e/learn.spec.ts`.
- Local `main` can lag `origin/main`; diff against `origin/main` when reviewing a branch.
- Under the full `npm test` or e2e run, heavy tests can time out; each passes alone. Close Ableton/Unity and rerun.
- A new export only its own file uses fails CI (knip).
- The e2e suite runs against `dist-demo`: `npm run build:demo` first.
- Vendored `src/omr/copisteria/` is ignored by knip; don't refactor it.
- Still open with Itai: the ⚙ counters and GoatCounter numbers.
- `PLAN.md` and `docs/STATE_OF_THE_UNION.md` are reference and history; the plans are `docs/plans/mvp-release.md` and `docs/plans/v1-focus.md`.
