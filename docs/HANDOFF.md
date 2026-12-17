# Handoff (2026-12-18, Print/PDF export + Duet backlog)

## Goal
Duet backlog (Claude Docs "What Reharm Lab should be", ids NNQ6hL5n7h2aK5VQHaJV3Q and UQxwagmnzCokZWNUAHnJ5e) plus the upload-first headline (`docs/plans/upload-first.md`).

## Done
- On main: #76, #78 to #94 (X-Ray, start card, moods, voicing dock, typed changes, tune shelf, phone pass, chord reader, Bring a tune).
- This PR: "🖨 Print or save as PDF" in ⋯ More tools (and Ctrl+P). `apps/web/src/print/`: `usePrint` mounts `PrintSheet`
  only while printing (beforeprint with flushSync, unmount 1 s after afterprint, dark theme lifted). The sheet shows the whole
  form engraved with the reharm, the chords each move replaced small above it (`LeadSheet` `originals`), the colour key,
  the level's glossary meaning and a numbered move list (`printRows.ts`). 32 bars per drawing, so a standard fits one
  A4 page; longer forms break pages (`LeadSheet` `continued`). e2e: `print.spec.ts`.

## In progress
- Nothing.

## Next 3 steps
1. Itai picks a host for the reader (Node 22, writable `READ_USAGE_FILE`, key, `DEMO_MODE=true`,
   `READ_CHART_PUBLIC=true`) and a Console spending limit; then build Pages with `VITE_READER_URL`.
2. More tools as a side menu; then the demo Progress page that loaded forever (reproduce first).
3. Duet 10 (Ask line), 12 (path ribbon), 7 (sound pass), 14 (more mood tunes).

## Also open
- Export, later: MusicXML and MIDI of the voicings (Itai chose Print/PDF only this round).
- Print: at L4 the move names pile up (the lead sheet's label packing, same on screen); move summaries repeat for
  Constant structure. Not tried in a real Safari/iPad/phone print dialog, on US Letter, or with a mood on.
- Melody files (MusicXML/MIDI) and "Read the notes" still live inside the melody panel, reached through the melody chip.
- MVP P0 8 hardware checks, then v1.0.0 and launch; check the duplicate tritone sub in the Coach list first.
- Fresh-viewer notes not fixed: dock caption on a 6 chord; the ⚙ alone on its row on a phone; "Stay on X" and
  "Whole setlist" don't say what they do.

## Decisions and why
- Print/PDF ships free now (Itai, 2026-12-18), though the "calm path" doc had kept it for a possible paid Lab Pass.
- Print uses the browser's Save as PDF: no PDF library, nothing hosted, works in the demo.
- The sheet mounts only while printing, so the screen never renders a second engraved form.
- Photo/PDF is the filled Bring-a-tune chip, not iReal: upload-first is the headline.
- Code, not the model, writes repeats out; the key comes from Type the changes' own guess, not the reader's tonic.

## Gotchas
- The print sheet is `display: none` on screen: tests emulate print media before role queries (`print.spec.ts`).
- Headless print() opens nothing: tests stub it to dispatch `beforeprint`.
- Chord-reader test pages (never commit): `%TEMP%\claude\f59da15d970c1629\ce15ca8d-…\scratchpad\blind\page1-9.png`.
  Temp API on a scratch DB: `.claude/rules/api.md`.
- `npm run knip` crashes on Windows; CI runs it. Run vitest through `npm test`, not a root `npx vitest`, which sweeps in e2e specs.
- Local e2e: installed Chrome via a config that sets `launchOptions.executablePath`. Runs against `dist-demo` on 4175.
- `vite preview` children can outlive a stopped background task: free the port by PID afterwards.
- The demo opens on Co-op Blues, an original: no melody chip there. Tests use `?tune=i-got-rhythm`, then `/`.
- Never import `@reharm/theory-core/subsheet` statically in the web app.
- First-run hints are capped at 22 words (`chipText.test.ts`, `e2e/learn.spec.ts`).
- Fetch before merging: other Claude sessions update main often.
