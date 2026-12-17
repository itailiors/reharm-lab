# Handoff (2026-12-15, chord reader built and limited; hosting next)

## Goal
Headline feature: bring your lead sheet (photo or PDF), get it reharmonized, learn the moves.
Plan and test results: `docs/plans/upload-first.md`. One PR for this branch at the end, after Itai reviews.

## Done (branch `claude/reharm-lab-marketing-ux-2b3694`, see git log for push state)
- 3eba41f: Setlist → "Reharmonize your lead sheet" (page beside a bar grid, typed chords).
- 56d9a54: `POST /api/read-chart` and "✨ Read the chords for me"; unsure bars flagged red.
- 5d61569: hosting limits and CORS (`readQuota.ts`); a demo build with `VITE_READER_URL` calls it.
  How it works and env vars: `.claude/rules/api.md`.
- d9c02d5: code-review fixes (photo downscale, size/page limits, in-flight reserve, refunds).
- Live test on 9 pages (scratch database, Itai's key in the worktree's `apps/api/.env`):
  phone photos 88/88 chords, all on Haiku alone, about $0.0025 a page; 150-153 of 158 bars in place.
  The 5 small web images (Sonnet) score 129-139/153, dragged down by one unreadable page.
- Static demo build → local public reader verified in the browser (CORS, A Train 31/31 bars).

## In progress
- Nothing half-built. PR #76 (Harmonic X-Ray, another session) touches `App.tsx` and `screens.ts`.

## Next 3 steps
1. Itai: review the branch and try "Read the chords for me" on your own pages, including a PDF
   (`npm run dev`, library mode; it spends a fraction of a cent a page).
2. Itai picks a host for the reader. It needs Node 22, a writable file for `READ_USAGE_FILE`,
   `ANTHROPIC_API_KEY`, `DEMO_MODE=true`, `READ_CHART_PUBLIC=true`. Set a Console spending limit too.
3. Build the Pages demo with `VITE_READER_URL=<host>` (deploy workflow env), then open the PR (/finish).

## Decisions and why
- Code, not the model, writes repeats out: the model only reads marks, so the form is deterministic.
  The first run, with the model writing them out, placed bars about as well but cost more and was slower.
- A chordless first bar is dropped as a pickup: Haiku kept pickups despite the prompt.
- `tidyBar()` maps "BbmA7" to maj7: that font's maj7 made Haiku's chords unparseable and sent every
  Autumn Leaves photo to Sonnet.
- Images under 600 px go straight to Sonnet: Haiku misread 325-469 px pages, read 798-950 px photos.
- Free at launch with limits, no paid tier (proposed, not explicitly approved).

## Gotchas
- Test pages (copyrighted, never commit): 9 pages in
  `%TEMP%\claude\f59da15d970c1629\ce15ca8d-adfa-49c3-9241-037177fcd392\scratchpad\blind\page1-9.png`.
  Runner and bar keys: `...\b142d339-ae4b-4727-a099-33202f74089e\scratchpad\run-endpoint.mjs`
  and `rescore.mjs`. A reboot may clear both.
- Run a temp API with `REHARM_DB=<scratch>` on 8787 for live tests. Stopping it orphans a node process:
  kill it by PID after checking its command line has no `watch` (`.claude/rules/api.md`).
- The per-visitor limit trusts `x-forwarded-for`; the monthly cap and the Console limit are the real stops.
- PDF pages are counted by `/Type /Page`; compressed object streams count as 0 and pass.
- A permission rule blocks writing `apps/api/.env.example`, so env vars are documented in the API rules.
- Rebuilding `dist-demo` with `VITE_READER_URL` changes the e2e target: rebuild without it after.
- Still open: P0 item 8 hardware checks, v1.0.0 tag and launch (`docs/plans/mvp-release.md` 8, 12, 13).
- Never import `@reharm/theory-core/subsheet` statically in the web app. Knip fails on unused exports.
