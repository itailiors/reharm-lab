# Handoff (2026-12-17, chord reader folded into Type the changes)

## Goal
Duet backlog (Claude Docs "What Reharm Lab should be", ids NNQ6hL5n7h2aK5VQHaJV3Q and UQxwagmnzCokZWNUAHnJ5e) plus the upload-first headline (`docs/plans/upload-first.md`).

## Done
- On main: #76, #78 to #91 (X-Ray, start card, moods, voicing dock, type the changes, tune shelf, kit).
- This branch: `POST /api/read-chart` (`readChart.ts`, limits in `readQuota.ts`, `.claude/rules/api.md`).
  Merged with main; the reader now fills Type the changes ("📷 Read them off a photo or PDF"), page beside
  the box, unsure bars named by line. The separate lead-sheet screen and `chordChart.ts` are gone.
- Verified live on a scratch DB: a photo read in ~40 s into 39 bars, saved as `typed-…`, opened.

## In progress
- Nothing. Branch not yet in a PR (one PR at the end, after Itai tries it).

## Next 3 steps
1. Itai: try the reader on your own pages and a PDF (`npm run dev`, start card → Type the changes).
2. Itai picks a host for the reader (Node 22, writable `READ_USAGE_FILE`, key, `DEMO_MODE=true`,
   `READ_CHART_PUBLIC=true`) and sets a Console spending limit; then build Pages with `VITE_READER_URL`.
3. Duet items 11 (phone pass), 10 (Ask line), 12 (path ribbon).

## Also open
- Duet 7 sound pass and 14 (more mood tunes); MVP P0 8 hardware checks, then v1.0.0 and launch.
- Duplicate tritone sub in the Coach list (`mvp-release.md`): check before the tag.

## Decisions and why
- The reader keeps its own JSON; the web writes it as typed text (`library/pageText.ts`) and the key
  comes from the box's own guess, so there is one way to type chords and one key rule.
- Code, not the model, writes repeats out; Haiku still slips on repeats sometimes (one live read
  played the A section three times), so the notes ask the player to check the endings.

## Gotchas
- Test pages (never commit): `%TEMP%\claude\f59da15d970c1629\ce15ca8d-…\scratchpad\blind\page1-9.png`;
  scorer `run-endpoint.mjs` in this session's scratchpad. The browser pane's file_upload sets them.
- Temp API: `REHARM_DB=<scratch> npx --prefix apps/api tsx apps/api/src/index.ts`, kill by PID after.
- `npm run knip` crashes on Windows; CI runs it. Heavy tests time out under the full suite; rerun alone.
- Never import `@reharm/theory-core/subsheet` statically in the web app.
- e2e runs against `dist-demo` on 4175 and needs a Playwright browser this PC lacks; CI runs it.
- Fetch before merging: other sessions update main often.
