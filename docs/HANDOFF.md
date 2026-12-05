# Handoff (2026-12-06, v1 item 1: "Drag the dial")

## Goal
Work through the v1 plan (`docs/plans/v1-focus.md`) in order: make the reharm dial the hook. Melody import on real hardware is still waiting on Itai.

## Done
- This branch (see git log): v1 item 1, one call to action.
  - `LevelDial.tsx`: the dial is draggable. Pointer down on any stop, slide across the others; each stop crossed sets the level. Window listeners (no pointer capture), so a plain click still works; `touch-pan-y` keeps vertical page scroll on phones.
  - Copy says "drag the dial" everywhere: Study and demo first-run hints (`learn/hints.ts`), README, meta/OG/Twitter descriptions in `apps/web/index.html` (OG now leads with what you hear), the two dial lines in App's Study panel. Before / After is named as the second control.
  - `learn-ux-spec.md` hint table and `v1-focus.md` item 1 updated; `e2e/learn.spec.ts` matches the new demo hint.
- Already on main: PDF crop and in-browser OMR (#60: "▭ Frame a line", "🎼 Read the notes", bar check; copista-2m on onnxruntime-web, WASM only), the jazz research notes (#61), and the docs reshuffle (#62: this file is the current-state file; Warm club A/B closed, opt-in "Band sound", Clean default).
- Earlier: code-quality cleanup steps 1 to 7 (#38–#47, #57, #58); melody import and the one-move-at-a-time panel (#53, #56).

## In progress
- Nothing. The queue's earlier attempt (`_queue-worktrees/TheWoodshed-8e4d09366a28`) is superseded; discard it. Status-app task a71a8d917700 stays open until the iPad test.

## Next 3 steps
1. v1 item 2, progressive disclosure: first run shows Study and Coach only; the rest under "More tools" after the first completed reharm (decide the returning-user affordance with Itai).
2. v1 item 3, hero demo: tritone-sub ii-V-I with its chromatic bass, auto A/B (tune and key still to choose).
3. Try "Read the notes" on an iPad (Itai): a Real Book PDF (100 MB or more) and a phone photo; check memory, speed, the 13 MB wasm. Then mirror the model files and `copista-meta.json` to a repo you control and change `BASE` in `src/omr/reader.ts`.

## Decisions and why
- Made the dial draggable rather than writing "Turn the dial": the plan's copy must be true, and dragging is what the research's first-15-seconds flow asks for.
- The Study first-run hint is the "coach mark" of item 1; no separate coach-mark component exists. The OG image is unchanged.
- No melodies for copyrighted tunes are hosted or bundled; they come from files the user supplies, read on the device only.
- Omit `accept` on the melody file input: iPad Safari greys out `.mxl`.

## Gotchas
- First-run hints are capped at 22 words (`chipText.test.ts`); that is what failed the queue run.
- Changing hint copy also means updating `e2e/learn.spec.ts` (it asserts the demo Study hint text).
- Local `main` can lag `origin/main`; diff against `origin/main` when reviewing a branch.
- Under the full `npm test` or e2e run, heavy tests can time out; each passes alone. Close Ableton/Unity and rerun.
- A new export only its own file uses fails CI (knip).
- The e2e suite runs against `dist-demo`: `npm run build:demo` first.
- Vendored `src/omr/copisteria/` is ignored by knip; don't refactor it.
- Still open with Itai: the ⚙ counters.
- `PLAN.md` and `docs/STATE_OF_THE_UNION.md` are reference and history; the plans are `docs/plans/mvp-release.md` and `docs/plans/v1-focus.md`.
