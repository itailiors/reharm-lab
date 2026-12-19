# Handoff (2026-12-18, launch blockers)

## Goal
Launch Reharm Lab free in the next few days (no Buy Me a Coffee yet: feedback over tips), posting one subreddit at a time,
starting with r/jazzpiano. Post drafts and the subreddit plan go in App-Marketing-HQ, not here.

## Done
- On main: #76 to #97 (X-Ray, start card, moods, voicing dock, typed changes, tune shelf, phone pass, chord reader, Bring a tune,
  Print/PDF, More tools drawer).
- Launch blockers, run as 4 cloud sessions (tag `launch-blockers`), all merged on green CI:
  - #99 demo Progress page hang: IndexedDB open that never answers now times out after 2.5 s and falls back to the in-memory
    store; the passport shows the labelled sample notebook. e2e `progress.spec.ts` (desktop + phone).
  - #98 duplicate tritone sub: real (Co-op Blues bars 8 and 11, Sunny Side, I Got Rhythm A sections). `coachMoveList` in
    theory-core folds same rule + same new chords + same target into one row ("bars 8, 11 · L2"); Gospel turnaround vs
    tritone sub at bar 10 stays two rows on purpose. Test sweeps all bundled, mood and daily tunes at L1-L4.
  - #100 reader hosting prep: Fly.io (free plan, machine sleeps, 1 GB volume keeps the $5 cap). `apps/api/Dockerfile`,
    `fly.toml`, `docs/deploy-reader.md`; `/api/health` says `readerUsage: "ephemeral"` when the usage file isn't on a volume.
    CI e2e still runs without the reader; main's Pages build uses `VITE_READER_URL` when the repo variable is set.
  - #101 hardware prep: iReal importer fixed on 1,967 public charts (bare `'` cut links, alternate chords read as played,
    `{`...`]` and N3 endings hung it); every 🎹 button says "No MIDI in this browser" / "MIDI blocked by the browser";
    Harmony Catcher takes hands up to 150 ms apart as one chord. Itai's checklist: `docs/plans/hardware-checklist.md`.

## In progress
- Itai is hosting the reader on Fly (2026-12-19): `fly launch` rewrote `fly.toml` locally (same settings, comments
  stripped, `[[mounts]]`); it is uncommitted and not in this PR. Commit it with the next change if it deploys cleanly.

## Next 3 steps
1. Itai: host the reader (`docs/deploy-reader.md`: Console key with a monthly limit, `fly deploy` with the volume,
   check `/api/health` shows `"readerUsage": "saved"`, set repo variable `VITE_READER_URL`, re-run CI on main).
2. Itai: the 12-step `docs/plans/hardware-checklist.md` (real keyboard, real iReal export, real Firefox).
3. Make the Tally feedback link visible outside the ⚙ menu (e.g. after the first reharm), then record the share clip and post.

## Also open
- From the sessions, not fixed: demo notebook error says "start the API" (wrong in the demo); "Your vocabulary" tab shows
  "Counting your catches…" forever if its load fails; opening More tools from the Voicings page flaked in e2e (buttons
  re-render); at L4 many "Constant structure" Coach rows share a title.
- iReal, not fixed: codas and D.S./D.C. import in written order (with a note); mixed meters read in the first meter;
  tunes opening on N.C. bars start their harmony late.
- More tools, fresh-viewer notes (ask Itai first): the two X-ray names read as one feature; "Today's reharm" vs
  "Reharm Daily"; grey descriptions hard to read on a phone; no "you are here".
- Print: L4 move names pile up; not tried in a real Safari/iPad/phone print dialog or on US Letter.
- Duet 10 (Ask line), 12 (path ribbon), 7 (sound pass), 14 (more mood tunes); MusicXML/MIDI export later.

## Decisions and why
- Launch free with no tip jar: the reader is the only cost and is capped at $5/month in code; a coffee link from an unknown
  account reads as selling on r/jazzpiano. Add tips once people come back or ask to pay.
- Fly.io for the reader: the only free option compared whose disk survives a redeploy (Render free and Cloudflare
  Containers wipe it, which silently resets the cap).
- Coach dedupe lives in theory-core, not a UI filter.

## Gotchas
- Cloud sessions' e2e shows ~10 failures from the blocked analytics host (gc.zgo.at console errors); GitHub CI is the check.
- e2e opens More tools as `getByRole("dialog", { name: "More tools" })`; the drawer slides in, so poll positions.
- The print sheet is `display: none` on screen: tests emulate print media first; headless print() is stubbed.
- `npm run knip` crashes on Windows; CI runs it. Run vitest through `npm test`, not a root `npx vitest`.
- Local e2e: a throwaway config (installed Chrome `executablePath`, trace off) against `dist-demo` on 4175.
- The demo opens on Co-op Blues, an original: no melody chip. Tests use `?tune=i-got-rhythm`, then `/`.
- Never import `@reharm/theory-core/subsheet` statically in the web app. First-run hints max 22 words.
- Fetch before merging: other Claude sessions update main often.
