# Handoff (2026-12-18, More tools drawer + Duet backlog)

## Goal
Duet backlog (Claude Docs "What Reharm Lab should be", ids NNQ6hL5n7h2aK5VQHaJV3Q and UQxwagmnzCokZWNUAHnJ5e) plus the upload-first headline (`docs/plans/upload-first.md`).

## Done
- On main: #76, #78 to #95 (X-Ray, start card, moods, voicing dock, typed changes, tune shelf, phone pass, chord reader, Bring a tune, Print/PDF).
- This PR: ⋯ More tools is a modal drawer from the left (Itai's #92 phone notes), with tools under headings (`MoreGroup`):
  Pages, then on Study: Keep and send, Tunes to open, Look inside, plus a desktop row (⌨, pedal). Esc, ✕ or a tap on the veil
  closes it; keys stop at the drawer, so Study/Practice shortcuts don't fire behind it. e2e: `learn.spec.ts`.

## In progress
- Nothing.

## Next 3 steps
1. The demo Progress page that loaded forever: reproduce it in the demo build first, on its own branch.
2. Itai picks a host for the reader (Node 22, writable `READ_USAGE_FILE`, key, `DEMO_MODE=true`,
   `READ_CHART_PUBLIC=true`) and a Console spending limit; then build Pages with `VITE_READER_URL`.
3. Duet 10 (Ask line), 12 (path ribbon), 7 (sound pass), 14 (more mood tunes).

## Also open
- More tools, fresh-viewer notes (ask Itai first): "Engine X-ray & Proof" vs "Harmonic X-Ray" read as one feature;
  "Today's reharm" vs "Reharm Daily" are easy to mix up; the grey item descriptions are hard to read on a phone; no "you are here".
  Not tried on a real phone or in the dark theme. Focus goes to body after Share (as before).
- Export, later: MusicXML and MIDI of the voicings (Itai chose Print/PDF only this round).
- Print: at L4 the move names pile up (the lead sheet's label packing, same on screen); move summaries repeat for
  Constant structure. Not tried in a real Safari/iPad/phone print dialog, on US Letter, or with a mood on.
- Melody files (MusicXML/MIDI) and "Read the notes" still live inside the melody panel, reached through the melody chip.
- MVP P0 8 hardware checks, then v1.0.0 and launch; check the duplicate tritone sub in the Coach list first.
- Fresh-viewer notes not fixed: dock caption on a 6 chord; the ⚙ alone on its row on a phone; "Stay on X" and
  "Whole setlist" don't say what they do.

## Decisions and why
- More tools is modal (veil, focus in, keys stopped): a drawer that let Space reach the page started the band instead of closing.
- Keep and send sits right under Pages, so Share and Print show on a phone without a scroll.
- Print/PDF ships free now (Itai, 2026-12-18); it uses the browser's Save as PDF and mounts its sheet only while printing.
- Photo/PDF is the filled Bring-a-tune chip, not iReal: upload-first is the headline.
- Code, not the model, writes repeats out; the key comes from Type the changes' own guess, not the reader's tonic.

## Gotchas
- e2e opens More tools as `getByRole("dialog", { name: "More tools" })`; the drawer slides in, so poll positions.
- The print sheet is `display: none` on screen: tests emulate print media before role queries (`print.spec.ts`).
- Headless print() opens nothing: tests stub it to dispatch `beforeprint`.
- Chord-reader test pages (never commit): `%TEMP%\claude\f59da15d970c1629\ce15ca8d-…\scratchpad\blind\page1-9.png`.
  Temp API on a scratch DB: `.claude/rules/api.md`.
- `npm run knip` crashes on Windows; CI runs it. Run vitest through `npm test`, not a root `npx vitest`, which sweeps in e2e specs.
- Local e2e: a throwaway config (repo config + installed Chrome `executablePath`, trace off) against `dist-demo` on 4175.
  Under full parallel load one Coach spec flakes (a different one each run); it passes alone.
- `vite preview` children can outlive a stopped background task: free the port by PID afterwards.
- The demo opens on Co-op Blues, an original: no melody chip there. Tests use `?tune=i-got-rhythm`, then `/`.
- Never import `@reharm/theory-core/subsheet` statically in the web app.
- First-run hints are capped at 22 words (`chipText.test.ts`, `e2e/learn.spec.ts`).
- Fetch before merging: other Claude sessions update main often.
