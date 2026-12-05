# v1 focus: make the reharm dial the hook

Decided 2026-12-04 (Itai, in a grilling session on `docs/research/core-feature-focus.md` and `docs/research/reharm-backlog.md`). This plan governs the v1.0.0 release; `mvp-release.md` stays the checklist for release hygiene.

## Decisions

1. **Audience: pianists.** The later MVP doc governs. Hiring managers are served by the same screen, because X-ray and Proof stay one click deep. The README and OG pitch lead with what you hear, not "deterministic" or "property tests".
2. **North Star: repeat engagement, read as day-7 return where possible.** Stretch target 7% (Amplitude). Not GitHub stars.
3. **Measurement: proxy events, no identifiers.** GoatCounter is cookieless and cannot see retention per person, so the privacy promise stays. Send custom events: "Today's reharm" clicks, "Drill it in 12 keys" clicks, listen-link opens and Before/After toggles. Real cohorts only if launch traffic justifies breaking the promise.
4. **Read the numbers.** GoatCounter (dashboard needs Itai's login) and the ⚙ localStorage counters are unread since 2026-11-27. Itai pastes them; the "More tools" cut proceeds without them if needed.
5. **Subtract and sharpen, no new modes.** The hook is "turn the dial on a tune, hear it change, one move at a time, with a one-line reason."

## In scope for v1 (in this order)

1. **One call to action.** Unify the in-app hint, README, OG card and coach mark on "Drag the dial"; Before/After is the secondary control. *Done 2026-12-05: the dial is now draggable (pointer sweep across the stops), and the Study and demo hints, README, meta/OG/Twitter descriptions and dial copy say "drag the dial". The Study first-run hint is the coach mark; the OG image itself is unchanged.*
2. **Progressive disclosure.** First run shows Study and Coach only. Practice, Voicings, Changes, X-ray/Proof and Heatmap sit under "More tools" and appear after the first completed reharm. Nothing deleted, nothing locked.
3. **Hero demo.** Build the first-run ii-V-I around the existing tritone sub, with its audible chromatic bass line. Original, then reharm, auto A/B. Existing rules only.
4. **iReal import in the first 60 seconds** ("Try it on a tune you know"), chords only, kept in the browser. Settles `mvp-release.md` item 11b: the demo import stays. Say plainly that melody checking applies where a melody exists.
5. **Daily, minimal.** A "Today's reharm" pill in the Lab: one date-seeded move from theory-core, deep-linked into Study with Play ready (reuse `localPuzzleNumber` and the epoch in `dailyStatus.ts`). The separate Reharm Daily hub stays a one-way bridge.
6. **Move card to Coach.** "Drill it in 12 keys" on each move card, through the existing `?move=` bridge mapping into the SM-2 queue. Wiring only.
7. **Analytics events** from decision 3.
8. **Share.** Polish the listen link to open on a Play prompt; make an auto-captioned before/after clip for r/jazzpiano and Shorts (`mvp-release.md` item 13).
9. **Doc fixes** inside the accuracy pass (item 5): the `/reharm/` Daily link in `docs/SEO.md` is stale (the live site is `itailiors.github.io/reharm-daily/`); the STATE_OF_THE_UNION counts (17 rules, 9 claims) against 22 rules now.

Then the P0 hygiene in `mvp-release.md` (licences and credits, Catcher beta label, feedback channel, accuracy pass, release hygiene, hardware checks), then tag v1.0.0 and post.

## Out of scope until day-7 data

- Persona routing ("I'm new" / "I play jazz"): no evidence in music apps; one screen first.
- Daily streak, spoiler-free result glyph, embeddable player, rewiring the Daily hub to the engine.
- All reharm backlog rules (#7, 9, 17, 8, 13, 6, 16, 18 and the "Later" table), Harmony Catcher expansion, Hidden Line (stays behind `?line=1`), melody-aware root search.
- Self-hosting samples (`mvp-release.md` item 9) unless a hardware check fails.

## Open items

- Which Daily URL is canonical in code (`dailyStatus.ts` uses `reharm-daily`; fixed in doc by item 9).
- Hero demo tune and key for the tritone-sub ii-V-I are not chosen.
- Whether the 2-tab first run needs a visible "More tools" affordance for returning users: decide in the build, check with Itai.
- Sources: the research notes themselves flag weak evidence (no jazz-practice retention data; Hook Model critiques; the "wow" ranking is inference). Treat the plan as hypotheses to test with the events above.
