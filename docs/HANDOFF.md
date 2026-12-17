# Handoff (2026-12-17, chord reader + Duet backlog)

## Goal
Duet backlog (Claude Docs "What Reharm Lab should be", ids NNQ6hL5n7h2aK5VQHaJV3Q and UQxwagmnzCokZWNUAHnJ5e) plus the upload-first headline (`docs/plans/upload-first.md`).

## Done
- On main: #76, #78 to #92 (X-Ray, start card, moods, voicing dock, typed changes, tune shelf, phone pass #92).
- This PR: chord reader `POST /api/read-chart` (`readChart.ts`, limits `readQuota.ts`, `.claude/rules/api.md`).
  Type the changes gets "📷 Read them off a photo or PDF": page beside the box, box filled as typed text
  (`library/pageText.ts`), unsure bars named by line. Old lead-sheet screen and `chordChart.ts` removed.

## In progress
- Nothing.

## Next 3 steps
1. Imports in one place: iReal, PDF/photo (now also the chord reader), MusicXML/MIDI, typed. Itai couldn't find PDF/photo.
2. Itai picks a host for the reader (Node 22, writable `READ_USAGE_FILE`, key, `DEMO_MODE=true`,
   `READ_CHART_PUBLIC=true`) and a Console spending limit; then build Pages with `VITE_READER_URL`.
3. Export: printable lead sheet with every chord (original and reharm), PDF/print and MusicXML. Check what exists.

## Also open
- More tools as a side menu; demo Progress page that loaded forever (reproduce first).
- Duet 10 (Ask line), 12 (path ribbon), 7 (sound pass), 14 (more mood tunes).
- MVP P0 8 hardware checks, then v1.0.0 and launch; check the duplicate tritone sub in the Coach list first.
- Fresh-viewer notes not fixed: dock caption on a 6 chord; the ⚙ alone on its row on a phone.

## Decisions and why
- Code, not the model, writes repeats out; Haiku still slips (one live read played the A section three times).
- The key comes from Type the changes' own guess, not the reader's tonic: one key rule.
- Tap targets: one shared coarse-pointer rule in `index.css`.

## Gotchas
- Chord-reader test pages (never commit): `%TEMP%\claude\f59da15d970c1629\ce15ca8d-…\scratchpad\blind\page1-9.png`;
  the browser pane's file_upload sets them. Temp API on a scratch DB: `.claude/rules/api.md`.
- `npm run knip` crashes on Windows; CI runs it. Heavy engine tests time out at 5 s under the full suite.
- Local e2e: installed Chrome via a config that sets `launchOptions.executablePath`. Runs against `dist-demo` on 4175.
- Never import `@reharm/theory-core/subsheet` statically in the web app.
- First-run hints are capped at 22 words (`chipText.test.ts`, `e2e/learn.spec.ts`).
- Fetch before merging: other Claude sessions update main often.
