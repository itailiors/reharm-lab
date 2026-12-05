# Handoff (2026-12-05, PDF crop and in-browser OMR)

## Goal
Melody import from a PDF or photo: frame one line, read the notes on the device, check every bar. Next is the v1 plan (`docs/plans/v1-focus.md`).

## Done
- Branch `claude/melody-pdf-crop-omr-8442cd` (see git log, one commit), built after a spike on a real Real Book page (p.426):
  - Crop: "▭ Frame a line" on `ScorePage.tsx` shows only the framed line; frame saved per file, page and turn in `reharm.pageCrop:` (pinned in `storageKeys.test.ts`).
  - OMR: "🎼 Read the notes" captures the frame (or page), sends it to a Web Worker (`src/omr/`), gets MusicXML back, and feeds the existing MusicXML path into the melody boxes.
  - Bar check in `MelodyPanel.tsx`: bars that don't hold the bar length are listed, and Save stays off until each is fixed or confirmed. `src/omr/tidyScan.ts` (with tests) drops empty measures and finds the pickup.
- Docs: this file is now the current-state file; `PLAN.md` and `docs/STATE_OF_THE_UNION.md` carry a reference header; the Warm club A/B is closed (opt-in "Band sound", Clean default).
- Spike result: clean engraving 29/29 notes; the Real Book page about 29 of 32 bars right once clef and key were forced.

## In progress
- Nothing in code. Status-app task a71a8d917700 is not marked done until the iPad test.

## Next 3 steps
1. Try "Read the notes" on an iPad (Itai): a Real Book PDF and a phone photo; check memory, speed, the 13 MB wasm, and that the first download works over cellular or wifi.
2. Mirror the three model files and `copista-meta.json` to a repo you control and change `BASE` in `src/omr/reader.ts` (the SHA-256s stay valid).
3. The v1 plan (`docs/plans/v1-focus.md`): pick its first item.

## Decisions and why
- Engine: copista-2m on onnxruntime-web, WASM only, one thread. WebGPU and threads left out: unproven on iPad Safari, and a static host can't send the COOP/COEP headers threads need.
- Every staff is read as treble in the tune's key (`setForcedReading` in vendored `write.js`): a fake book prints clef and key on line 1 only, and the model guessed bass clef or percussion for later lines.
- Models come from Hugging Face `pauldubois98/musicocr-models`, pinned to a commit and checked by SHA-256, cached in the Cache API. Not bundled (16 MB).
- Small scans are read at 2x (3x was worse); big photos as they are; huge ones scaled to 2400 px wide.
- Chord symbols are never read: they come from the iReal import. Rests are not stored in the melody, so the bar check can't see a missed note inside a bar that still adds up.
- `src/omr/engine.ts` was renamed `reader.ts`: `toneIsolation.test.ts` flags any import of a file named `engine.ts`.

## Gotchas
- Vendored `src/omr/copisteria/` (about 6,900 lines, Apache-2.0 and MIT, see `src/omr/NOTICE.md`) is ignored by knip and has only `index.d.ts` for types. Don't refactor it.
- Local `main` can lag `origin/main`; diff against `origin/main` when reviewing a branch.
- The e2e suite runs against `dist-demo`: run `npm run build:demo` before `npx playwright test`. CI never runs a real read (the model download would make it flaky).
- Under the full `npm test` or e2e run, heavy tests can time out when RAM is low; each passes alone.
- A fresh worktree needs `npm ci` before typecheck (pdfjs-dist was missing).
- Still open with Itai: the ⚙ counters.
- This file is the current-state file. `PLAN.md` and `docs/STATE_OF_THE_UNION.md` are reference and history; the plans are `docs/plans/mvp-release.md` and `docs/plans/v1-focus.md`.
