# Handoff (2026-12-18, imports in one place + Duet backlog)

## Goal
Duet backlog (Claude Docs "What Reharm Lab should be", ids NNQ6hL5n7h2aK5VQHaJV3Q and UQxwagmnzCokZWNUAHnJ5e) plus the upload-first headline (`docs/plans/upload-first.md`).

## Done
- On main: #76, #78 to #93 (X-Ray, start card, moods, voicing dock, typed changes, tune shelf, phone pass #92, chord reader #93).
- This PR: imports in one place. `components/learn/BringATune.tsx` is one row: "📷 Chords from a photo or PDF" (filled, first),
  iReal Pro link, Type the changes, "Add the melody to X" (only when the tune can take one). It sits on the start card
  ("Bring a tune of your own") and at the top of the setlist drawer ("Bring a tune"). A drawer pick opens the start card on it
  (`bringTune` in App); a page picked opens beside the typed box (`TypeChanges` `initialPage`). Where the reader is on, the
  AI-service line shows under the chips before the pick. e2e: `typeChanges.spec.ts` "Bring a tune".

## In progress
- Nothing.

## Next 3 steps
1. Itai picks a host for the reader (Node 22, writable `READ_USAGE_FILE`, key, `DEMO_MODE=true`,
   `READ_CHART_PUBLIC=true`) and a Console spending limit; then build Pages with `VITE_READER_URL`.
2. Export: printable lead sheet with every chord (original and reharm), PDF/print and MusicXML. Check what exists.
3. More tools as a side menu; then the demo Progress page that loaded forever (reproduce first).

## Also open
- Melody files (MusicXML/MIDI) and "Read the notes" still live inside the melody panel, reached through the melody chip.
- Duet 10 (Ask line), 12 (path ribbon), 7 (sound pass), 14 (more mood tunes).
- MVP P0 8 hardware checks, then v1.0.0 and launch; check the duplicate tritone sub in the Coach list first.
- Fresh-viewer notes not fixed: dock caption on a 6 chord; the ⚙ alone on its row on a phone; "Stay on X" and
  "Whole setlist" don't say what they do.

## Decisions and why
- Photo/PDF is the filled chip, not iReal: upload-first is the headline, and it was the one Itai couldn't find.
- The page picker opens from the chip's own tap (hidden input in `BringATune`), since a picker opened after a re-render
  loses the tap's permission on phones.
- Code, not the model, writes repeats out; the key comes from Type the changes' own guess, not the reader's tonic.

## Gotchas
- Chord-reader test pages (never commit): `%TEMP%\claude\f59da15d970c1629\ce15ca8d-…\scratchpad\blind\page1-9.png`.
  Temp API on a scratch DB: `.claude/rules/api.md`.
- `npm run knip` crashes on Windows; CI runs it. Heavy engine tests time out at 5 s under the full suite (pass with
  `--testTimeout=60000`); under full e2e load some Coach specs fail and pass alone.
- Local e2e: installed Chrome via a config that sets `launchOptions.executablePath`. Runs against `dist-demo` on 4175;
  stop any preview on 4175 first.
- The demo opens on Co-op Blues, an original: no melody chip there. Tests use `?tune=i-got-rhythm`, then `/`.
- Never import `@reharm/theory-core/subsheet` statically in the web app.
- First-run hints are capped at 22 words (`chipText.test.ts`, `e2e/learn.spec.ts`).
- Fetch before merging: other Claude sessions update main often.
