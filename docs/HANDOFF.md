# Handoff (2026-12-17, Duet backlog)

## Goal
Work through the open items of the Duet backlog: the ranked list of 14 in the Claude Doc "What Reharm Lab should be" and the six pieces in "Reharm Lab as one calm path". The repo's `docs/plans/` lag behind those two docs, so read them first (Claude Docs MCP, ids NNQ6hL5n7h2aK5VQHaJV3Q and UQxwagmnzCokZWNUAHnJ5e).

## Done
- #76 and #78 to #90 are on `main` (X-Ray, start card, moods, voicing dock, calm first screen, clip, tricky-bar loop, Today's reharm, typed changes, tune shelf #90).
- This PR: Duet item 11, the phone pass, plus Itai's phone notes from 2026-12-17.
  - `components/practice/ScrollKeys.tsx` + `scrollKeysLayout.ts`: phone keyboard of 2+ octaves, 28-40 px keys, a sideways strip centred on the shape (dock and Voicings; Voicings writes degrees on the keys). A shape too wide at 28 px lets only its bass go off the edge. `PenKeyboard` `checkNear` puts the red check over the shape.
  - `index.css`: on touch screens every button, tab, radio, select and slider is at least 44 x 44 px (inline chips exempt). `e2e/phone.spec.ts` guards it (mobile project).
  - Settings panel fits the phone screen; tempo and volume share one pill (`VolumeMixer bare`); a chord tapped inside a move opens How to play for that chord and the move (`dockReharm` in App); on a phone the lead sheet stays folded while playing and follows the line (`leadSheetFold.ts` `sheetWindow`); the first-run tip is a quiet one-line note.

## In progress
- Nothing.

## Next 3 steps
1. Imports in one place: iReal, PDF/photo, MusicXML/MIDI, typed. Today PDF/photo hides in "Add the melody" (MelodyPanel, ScorePage) and a line in the Setlist drawer; Itai couldn't find it.
2. Export: a printable lead sheet with every chord (original and reharm), PDF/print and MusicXML. Check what exists first.
3. More tools as a side menu (drawer from the left, grouped tools); then the demo's Progress page that loaded forever (reproduce first).

## Also open
- Duet item 10 (Ask line, engine first) and 12 (path ribbon: Hear · Voice · Play · Keep).
- Duet item 7, sound pass (loudness layers, room reverb, limiter, band balance). Itai's ears decide.
- Duet item 14: 12 mood tunes against a target of 20 to 30 (public domain only).
- MVP P0 item 8 hardware checks (Itai), then tag v1.0.0 and launch. Check the "possible duplicate tritone sub in the Coach list" before the tag.
- Fresh-viewer notes not fixed: the dock's "Root, 3rd and 7th" caption on a 6 chord; the ⚙ alone on its row on a phone. Coach drill still uses the two-row phone keyboard.

## Never tried by ear or hardware
- #82 clip recording on a phone; #79 melodies against a printed source; #76 with a real camera and MIDI keyboard.

## Decisions and why
- Samples are committed to the repo, so previews that block other sites still play them.
- No melodies of copyrighted tunes are hosted or bundled; they come from files the user supplies.
- Tap targets: one shared coarse-pointer rule in `index.css`, not per-button classes.

## Gotchas
- `npm run knip` crashes on Windows ("Expected an absolute path, received C:"); CI on Linux runs it.
- Local e2e: no Playwright browser on this PC, but the installed Chrome works through a config that spreads `playwright.config.ts` and sets `launchOptions.executablePath`.
- Phone check without merging: `npm run preview -w @reharm/web -- --outDir dist-demo --port 4174 --strictPort --host`, then the PC's LAN address on port 4174.
- Never import `@reharm/theory-core/subsheet` statically in the web app: it puts 72 kB of charts back in the entry chunk.
- The app's base styles colour every h2 navy: a dark page must set its own heading colour.
- Under the full `npm test`, heavy engine tests time out at 5 s on this PC; they pass with a longer timeout.
- First-run hints are capped at 22 words (`chipText.test.ts`); hint copy changes also mean updating `e2e/learn.spec.ts`.
- The e2e suite runs against `dist-demo` on port 4175: `npm run build:demo` first.
- Fetch before merging: other Claude sessions update PR branches too.
