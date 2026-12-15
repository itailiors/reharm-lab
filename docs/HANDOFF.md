# Handoff (2026-12-15, PR #78: start card, My version, comping and self-hosted sounds)

## Goal
Ship PR #78 (`claude/start-screen-my-version`): the "What are you working on?" start card, "Keep as my version" per tune, sparser swung comping, and piano/bass/drum samples served from the app's own site. Then back to the MVP P0 list in `docs/plans/mvp-release.md`.

## Done
- PR #78, approved by Itai on 2026-12-15 after listening locally. Commits 48b5e4c..67bf366 (start card, My version shelf, phone layout, Salamander piano, sparser comping, softer synth ride).
- 7c595fc: Fluid R3 bass (10 MP3) and drum kit (8 WebAudioFont .js) from `npm run fetch:sounds -w @reharm/web`, in `apps/web/public/audio/band/`.
- Earlier (2026-12-12): MVP P0 items 1 to 7 done (OG card and README at 22 rules / 10 claims, release hygiene, Lighthouse).

## In progress
- PR #78 is not merged: Itai said "don't merge anything" this session. Merge when he says so.

## Next 3 steps
1. Merge #78 on Itai's word, then check the live demo plays the self-hosted bass and drums (no requests to gleitz or surikov).
2. Itai: P0 item 8 hardware checks (Harmony Catcher with a real keyboard, real iReal imports, Firefox fallback message) and the share clip's sound take (`HEADED=1 node videos/scripts/15-share-before-after.mjs`, OBS).
3. P0 item 12: tag v1.0.0 with a GitHub Release from `git log`, then launch per item 13.

## Decisions and why
- Samples are committed to the repo, not fetched at build time: the page then loads them wherever it loads, including previews that block other sites.
- `vite.config.ts` turns on `VITE_LOCAL_PIANO` / `VITE_LOCAL_BAND` only when the sample files exist, so a checkout without them falls back to the CDNs.
- Swing comping picks one of eight seeded figures a bar (theory-core stays deterministic).
- Counts are held by a test rather than generated into the OG card: the card is a hand-rendered PNG.
- No melodies for copyrighted tunes are hosted or bundled; they come from files the user supplies.

## Gotchas
- The drum samples are .js files (WebAudioFont format); they start with a `console.log`, which is the library's own, not ours.
- Never import `@reharm/theory-core/subsheet` statically in the web app: it puts 72 kB of charts back in the entry chunk.
- Lighthouse: `npx -y lighthouse@13.7.0 <url> --chrome-flags="--headless=new"` with `CHROME_PATH` set works when the MCP doesn't.
- Under the full `npm test`, heavy tests can time out on low RAM; each passes alone.
- First-run hints are capped at 22 words (`chipText.test.ts`); hint copy changes also mean updating `e2e/learn.spec.ts`.
- Local `main` can lag `origin/main`; diff against `origin/main` when reviewing a branch.
- A new export used only in its own file fails CI (knip). The e2e suite runs against `dist-demo`: `npm run build:demo` first.
- `PLAN.md` and `docs/STATE_OF_THE_UNION.md` are reference; the plans are `docs/plans/mvp-release.md` and `docs/plans/v1-focus.md`.
