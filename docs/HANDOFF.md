# Handoff (2026-12-12, MVP P0 items 5 and 7: accuracy pass, release hygiene)

## Goal
v1 plan (`docs/plans/v1-focus.md`) is done; now the P0 release hygiene in `docs/plans/mvp-release.md`, then tag v1.0.0 and post.

## Done
- This branch, 0dd7ee8: P0 item 5 accuracy pass. OG card re-rendered at 22 rules / 10 claims (`apps/web/scripts/og-card.html`, `public/og-image.png`); README rule library says twenty-two and lists the gospel and Barry Harris pack; new `apps/web/src/publicCounts.test.ts` fails if the card or README count drifts from `RULES` / `PROOFS`. v1-focus items 7 and 9 marked done (#68, #66).
- P0 items 1 to 4 were already built: Credits & licences dialog and README section, musician-name policy, Catcher beta label, Tally feedback link plus `bug.yml` issue template. Item 6 (GIF) done earlier.
- v1 items 1 to 9 all on main (#59 to #73). SUB SHEET bridge merged (#70, #74).

- This branch (see git log): P0 item 7 release hygiene, results in `mvp-release.md` item 7. e2e 84/84 with axe, Lighthouse live mobile 79/100/100/100 and desktop 99/100/100/100, console empty, all modes fit 400 px, deep links fine. Fixed a bundle regression: the SUB SHEET charts left the theory-core barrel for `@reharm/theory-core/subsheet` (API imports it; the web demo `import()`s it only for `subsheet-*` ids).

## In progress
- Nothing. Branch `claude/next-steps-f2976e`; see git log for push state.

## Next 3 steps
1. After this deploys: paste the live URL into a card validator to see the re-rendered OG card (22 rules / 10 claims). Optional: mobile TBT is 660 ms, the one weak Lighthouse metric.
2. Itai: P0 item 8 hardware checks (Harmony Catcher with a real keyboard, real iReal imports, Firefox fallback message), and record the share clip's sound take (`HEADED=1 node videos/scripts/15-share-before-after.mjs`, OBS; `VERTICAL=1` for Shorts).
3. P0 item 12: tag v1.0.0 with a GitHub Release from `git log`, then launch per item 13. Still open with Itai: the iPad "Read the notes" test and mirroring the OMR model files (`BASE` in `src/omr/reader.ts`).

## Decisions and why
- Counts are held by a test rather than generated into the card: the card is a hand-rendered PNG, so a failing test is the cheapest prompt to re-render.
- No melodies for copyrighted tunes are hosted or bundled; they come from files the user supplies, read on the device only.
- Omit `accept` on the melody file input: iPad Safari greys out `.mxl`.

## Gotchas
- Never import `@reharm/theory-core/subsheet` statically in the web app: it puts the 72 kB of charts back in the entry chunk.
- Lighthouse: the chrome-devtools MCP may fail to connect; `npx -y lighthouse@13.7.0 <url> --chrome-flags="--headless=new"` with `CHROME_PATH` set works.
- Re-rendering the OG card on Windows: give Chrome absolute paths and a `file:///C:/...` URL, or it treats the page as a host name (noted in og-card.html).
- Plan files can lag the code: grep and `git log -S` before building a step (P0 1 to 4 and v1 item 6 were already shipped).
- Under the full `npm test`, heavy tests time out (this run: `harmonyCatcher.catch.test.ts`); each passes alone. Close Ableton/Unity and rerun.
- First-run hints are capped at 22 words (`chipText.test.ts`); changing hint copy also means updating `e2e/learn.spec.ts`.
- Local `main` can lag `origin/main`; diff against `origin/main` when reviewing a branch.
- A new export only its own file uses fails CI (knip). The e2e suite runs against `dist-demo`: `npm run build:demo` first.
- Vendored `src/omr/copisteria/` is ignored by knip; don't refactor it.
- `PLAN.md` and `docs/STATE_OF_THE_UNION.md` are reference and history; the plans are `docs/plans/mvp-release.md` and `docs/plans/v1-focus.md`.
