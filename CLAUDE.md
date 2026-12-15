# Reharm Lab (formerly The Woodshed)

Jazz-piano reharmonization and practice app: npm workspaces with `packages/theory-core` (deterministic theory engine), `apps/web` (React/Vite UI) and `apps/api` (Hono proxy). Remote: `github.com/itailiors/reharm-lab` (renamed from TheWoodshed; the local folder keeps the old name). Live demo: `itailiors.github.io/reharm-lab/`.

Reference (read when relevant): `docs/STATE_OF_THE_UNION.md`: §1 file tree, §3 design-system constraints, §4 what works now, §5 the last recorded next steps, §6 commands and endpoints. Latest session handoff: `docs/HANDOFF.md`.
Detailed rules load when you touch their files: `.claude/rules/theory-core.md`, `api.md` (database, practice history, explain endpoint) and `web.md` (audio, input, resilience, Vite and browser-pane gotchas).

## How a session runs here (automatic: hooks in `.claude/hooks/`, settings in `.claude/workflow.json`)

Itai can just talk. Hooks keep every session on the briefed, checked path:

| Rule | Enforced by |
|---|---|
| Brief before building: Goal / Known / Done = / Check / Not in this round, written to `.claude/state/brief.md`, then wait for "go" ("quick:" skips it for small fixes) | `prompt-router.mjs` + `brief-gate.mjs` block edits and commits until "go" |
| Lead session on Opus at high effort; subagents on lighter models for lookups and mechanical edits | `.claude/settings.json` (`model`, `effortLevel`) |
| Done means checked: the reply ends with "Checked:" and "Not checked:" after `npm run ci` and the screen and sound checks | `done-gate.mjs` (Stop) |
| Visual work gets a first-time viewer: `fresh-viewer` agent sees only the frames or screens, never the brief | `done-gate.mjs` lists it; agent in `.claude/agents/` |
| Every correction becomes a check or a rule in `docs/taste.md` the same turn | `prompt-router.mjs` (also logs it to `.claude/state/corrections.jsonl`); weekly `rules-from-notes` skill |
| Past ~150k context, write `docs/HANDOFF.md` as a brief; the next session starts from it | `done-gate.mjs` + `session-brief.mjs` |
| After compaction, re-read the brief and the Definition of done | `session-brief.mjs` |
| Before starting, check `gh pr list` and `git branch -r` for overlapping work | brief step in `prompt-router.mjs` |

## How to work on this repo

- **The user.** Itai is an advanced jazz pianist (Bill Evans and Shaun Martin vocabulary) and a developer. Explain moves musically and precisely; skip basic theory definitions. Away from his MIDI keyboard he asks for work that can be verified without one.
- **Check before building.** Several requested features already existed (L3/L4 rules, CI, demo mode, practice-history backend). Grep the repo and `git log` first; say so if it's done, and build only the real gap.
- Run every command from the repo root. Verify UI in the browser preview: `.claude/launch.json` has `web` (:5173), `api` (:8787) and `web-demo-build` (:4174, serves `apps/web/dist-demo`; run `npm run build:demo` first). Read data from the page with JavaScript; screenshots can fail while the browser pane is hidden.
- Work on a branch, never on `main`. `main` requires the CI check "Typecheck, test, build", so a PR merges itself on green (`/finish`).
- **Protect Itai's data.** The `api` preview writes to `apps/api/data/reharm.sqlite`, his real library and practice history.
  - Never send test POSTs (practice runs, imports, deletes) to it.
  - If the dev app is on the Coach page and you inject fake MIDI or QWERTY notes, the Coach grades them and a *finished* run is saved to the real database. Test input in Study mode, in the static demo build (which never writes), or against a scratch database (procedure in `.claude/rules/api.md`).

## Core invariants

1. **theory-core is deterministic and decides every pitch.** Harmony, voicings, scales, melody checks, coach diffs, line evaluation, bass lines and drum patterns are pure, synchronous TypeScript. Anything "random" is **seeded** per tune.
2. **The LLM never computes notes.** It only writes prose about facts the server computed.
3. **Demo mode spends nothing and writes nothing**, and seeded data is never presented as real.
4. **Never hard-code a tune id**; derive from `referenceTune` (more in `.claude/rules/theory-core.md`).

## Definition of done

- `npm run ci` passes: the same steps as the GitHub check (typecheck, tests, knip, both builds, Playwright). A Stop hook runs typecheck, tests and knip when `.ts`/`.tsx` files changed.
- UI changes: screenshots at 390 px and 1280 px in the browser preview (demo build or Study mode), looked at against `docs/taste.md`, and a `fresh-viewer` take-away that matches the brief's Goal.
- Audio or timing changes: onsets checked against the grid in a test, plus a list of what Itai should listen for (tune, bar, speaker).
- Never send writes to the real database while verifying.
