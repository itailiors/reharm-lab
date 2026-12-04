# Make the reharm dial your hook

**Your hypothesis holds, with one sharpening: the hook is not "reharmonization of standards" in general but "turn the dial on a tune and hear it change, one move at a time, with a one-line reason."** That is the Study dial plus Before/After playback. It is the only feature that needs no MIDI, no account and no API, and it already opens reharmonized at L2 with one Play click away from sound (internal audit). It is also the one thing the competitor scan found nobody else owning in this exact form: a melody-checked, rule-explained, hear-it-first reharm trainer. Genius Jamtracks plays harmony levels but costs $19.99 and doesn't coach; Jazzify grades chord drills on MIDI but not reharm decisions; reharmonize.app and Jazz Piano Master's Reharm Engine generate or chat but don't validate against a melody ([Genius Jamtracks](https://apps.apple.com/us/app/genius-jamtracks/id1131210331), [Jazzify](https://en.jazzify.jp/blog/jazz-piano-reharmonization-first-steps/), [reharmonize.app thread](https://forums.irealpro.com/threads/free-jazz-practice-site-transposing-charts-a-chat-that-explains-the-changes-41-hand-transcribed-solos-reharmonize-app.35664/)). The return loop should be a **daily reharm** that ends in a Coach drill, because Amplitude data says first-week activation, not feature count, predicts retention ([Amplitude](https://amplitude.com/blog/7-percent-retention-rule)). The biggest weaknesses are not features but **the demo tune (an unknown original, because standards' melodies are rights-blocked), about 18 top-level controls on first paint, and zero usage data**. Fix those before adding anything.

## The recommendation and why the rivals lose

The ranking below comes from the repo audit (criteria: time to first value, no hardware, uniqueness, 20-second demo-ability, repeat-visit fit, maturity). The competitor and retention notes support it; the internal audit itself notes there is no user-behaviour data behind it.

| Rank | Candidate | Verdict |
|---|---|---|
| 1 | **Reharm dial + A/B (Study)** | The hook. Zero setup, unique, already the README, GIF, OG card and deep-link story. |
| 2 | **Coach + SM-2** | The retention engine behind the hook, not the headline. Deepest loop, but needs MIDI to shine and is a second-session feature. |
| 3 | **Daily** | Best habit shape (Wordle-like), but a separate site; contents not inspected. Make it the trigger, not a product. |
| 4 | **Changes game** | Hardware-free and mobile-friendly, but runs on its own `ears/` module, so it dilutes "reharm" identity. |
| 5 | **Engine X-ray / Proof** | Rigor showpiece. One click deep already; leave it there. |
| 6 | **Voicings** | Commodity-adjacent shape library; supports Coach. |
| 7 | **Harmony Catcher** | Distinctive ("the app notices the reharm you played") but beta and needs live playing. Later engagement layer. |
| 8 | **Hidden Line** | Promising visual, off behind `?line=1`, untested in a real session. |
| 9 | **Heatmap** | Mature, but a separate soloing use case. |
| 10 | **Setlist / iReal import** | Table stakes, but it solves the "unknown tune" problem, so it matters more than its rank suggests (see risks). |

Why not the others as the hook: Changes and Voicings do not depend on the reharm engine, so promoting them blurs the pitch. Coach needs hardware most web visitors lack, and the market evidence is that jazz learners churn from "content without feedback," which Coach fixes only for people who already believe in the reharm. Catcher and Hidden Line are unproven.

## Make it one gesture: hear, change, understand, play

Pedagogy supports the sequence. Sources that give an order converge on **tritone sub on V7 first**, then secondary dominants, diminished passing chords, backdoor ii-V, with Coltrane changes later ([Jazzify ladder](https://en.jazzify.jp/blog/jazz-piano-reharmonization-first-steps/), [PianoGroove](https://www.pianogroove.com/jazz-piano-lessons/tritone-substitution-tutorial/)). That maps onto your L1-L4. The audible "wow" is the chromatically descending bass line, which needs zero theory. The "wow ranking" itself is inference, not a documented fact. The same sources say to play the original first and change one thing at a time, which is exactly an A/B toggle.

The simplest version for both audiences is the same screen with different defaults, not two products:

- **New users:** show what they hear before the name ("the bass slides down a half step") and reveal "tritone sub" as the reward. Cap the reharm strength so it never sounds like an exercise (Jazzify warns that too many subs does).
- **Advanced pianists (Evans and Shaun Martin vocabulary):** the differentiator is the voicing layer at L3-L4, rootless A/B voicings of the result and upper-structure alterations ([piano.org](https://piano.org/theory/rootless-voicings/)). Give them "Drill the voicing" into Coach and key-by-key SM-2 as the same dial's next step.
- **Trust:** show the engine's facts (notes, shared tones) next to the one-line prose. Fluent LLM prose raises reliance even when wrong; feature-based explanations promote scrutiny ([ACM](https://dl.acm.org/doi/full/10.1145/3834580.3838739)). Your "Claude writes prose only" rule already fits this; surface it.

## Core loop: trigger, action, reward, investment

Treat the Hook Model as a checklist, not proof: critics find no controlled evidence for the whole package, and the best-supported piece is repetition in a stable context ([Behavioral Scientist](https://www.thebehavioralscientist.com/articles/hooked-how-to-build-habit-forming-products-is-wrong)). The pattern that is evidenced is Duolingo's: one complete micro-session per day ("one lesson" moved DAU, "one exercise" did not) and one North Star metric, not more features ([Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)).

| Stage | Design |
|---|---|
| **Trigger** | Daily reharm: one tune, one spot, same for everyone, seeded by date (zero server). Early on, the trigger is external: a shared listen-link or a post on r/jazzpiano. Later, a bookmark or PWA badge ("1 puzzle left today" already exists). |
| **Action** | About 2 minutes: hear original, turn the dial or pick one move, A/B it, read the one-line why. Optional: play it (QWERTY, on-screen or MIDI). |
| **Reward** | Immediate and audible, with the move named after the fact. Self-contained, because Strava's cold-start failure shows social rewards need a graph you don't have ([Trophy on Strava](https://trophy.so/blog/strava-gamification-case-study)). |
| **Investment** | Your "safe subset": moves you've kept, keys stamped in the passport, a personal book of reharms, SM-2 due queue. Jazzify's own advice (log trials; after about ten you know your safe subset) is this. Use a forgiving streak: one missed day barely affects habit formation, a missed week does ([Lally et al.](https://www.flexyourbrain.com/wp-content/uploads/2015/10/UL-STUDY-66-Days-IJSP_998-1009.pdf)). |

Evidence caveats: no jazz-practice retention data exists in any note, and "reharm of the day" has no retention evidence in this niche; treat it as a hypothesis to test. Benchmarks for education apps (D1 about 25%, D7 about 9%, D30 about 3.5%, sources disagree widely) are mobile-install numbers; a web tool without push will probably sit below them. Use Amplitude's **7% day-7 return** as the stretch target ([MWM](https://mwm.ai/glossary/retention), [Amplitude](https://amplitude.com/blog/7-percent-retention-rule)).

## First 60 seconds

Sound needs one gesture, so the hero button is the audio unlock and the first-sound budget ([Chrome autoplay policy](https://developer.chrome.com/blog/autoplay)). The targets below are design proposals, not sourced benchmarks.

- **0-3 s:** Landing is Study, already at L2 with the moves inked. One dominant control: a big **Play** (via `?play=1`-style prompt). Persona routing is two quiet buttons, "I'm new" / "I play jazz", that only change defaults (explanation depth, default tab), never hide features.
- **3-15 s:** The band plays the original, then the reharm, automatically, with a one-tap swap. The first "wow" is a tritone-sub bass line on a ii-V-I the visitor just heard plain. The visible hint says one thing: "Drag the dial." Today the in-app hint says to press Before/After on cards while the README says to turn the dial; pick one (the dial).
- **15-40 s:** They drag L0 to L4 while the band plays. One-sentence why appears per move; the theory name is the reward. Show one coach mark at a time, tied to first use (NN/g: one at a time, short, at point of need; [NN/g](https://www.nngroup.com/articles/mobile-instructional-overlay/)).
- **40-60 s:** A single next step: "Try it on a tune you know" (iReal import) or "Play this voicing" (QWERTY). Ask for no sign-up; Duolingo-style, commitment comes after value ([relaunch.ai teardown](https://relaunch.ai/blog/duolingo-onboarding-teardown-7-b-tests-behind-their-9-conver), secondary source).

Choice limits: the jam-study evidence for "fewer choices" is contested (a later meta-analysis found a mean effect near zero), so cap choices per bar at about 3 as a testable default, not a law ([Mentarium](https://mentarium.io/mental-models/hicks-law)). Today's first screen has about 18 top-level controls and 55 interactive elements.

## What to demote or hide for v1

Principle: every supporting feature should feed the hero loop, not stand beside it. Feature-bloat evidence is practitioner opinion only, but Duolingo's failed side bets (moves counter, referral program) point the same way.

| Action | Features |
|---|---|
| **Keep on the front** | Study dial, A/B, key picker, Play, one Setlist entry. |
| **Keep, but one click deep** | Coach ("Drill the voicing" from each move card), Progress/passport, Daily pill, Share. |
| **Fold into "More tools" until first loop done** | Practice, Voicings, Changes, X-ray/Proof, Heatmap, Settings detail. Show 2 tabs by default (Study, Coach), reveal the rest after the first completed reharm. |
| **Hide or label beta** | Harmony Catcher (keep the label), Hidden Line (stays behind `?line=1`). |
| **Reposition** | Changes: pitch it as the no-keyboard ear warm-up that feeds the same SM-2, not a second headline. |

Do not delete anything; hiding is progressive disclosure, and your own docs already say prerequisites recommend and never lock.

## Shareable artifacts

The best-evidenced shareable is compact, spoiler-free and self-explanatory (Wordle's grid; the 9:16 Spotify Wrapped card), and it needs a shared daily item to be spoiler-free ([Game Developer](https://gamedeveloper.com/gdc2022/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success), [Webtonic](https://www.webtonic.io/blog/spotify-wrapped-marketing-strategy-7-lessons-from-a-viral-campaign)). Ranked by effort and fit:

1. **Listen link** (exists): URL with tune, key, level and picks that opens on a Play prompt. This is the real acquisition unit; post it on r/jazzpiano.
2. **Before/after clip or GIF** of a dial sweep (the GIF already exists). Make a per-day auto-captioned version for Reels/Shorts.
3. **Daily result glyph**: a row of rule icons by level, spoiler-free, copyable text.
4. **Embeddable player** for teachers' blogs. Later.

All must be client-rendered with no login, which is consistent with demo mode (no writes). No evidence in the notes that listen-links virally spread in music-theory tools; this is a guess about fit.

## Audience contradiction: hiring managers vs userbase

The repo says two different things. `docs/STATE_OF_THE_UNION.md` (2026-11-11) frames the phase goal as a "public portfolio launch aimed at hiring managers" and a "showcase of full-stack engineering." `docs/plans/mvp-release.md` (2026-11-25) says the release is "to build a userbase and gather feedback," with r/jazzpiano and Reels/Shorts as channels. The MVP doc is later and more specific, so I treat it as governing for the hook decision. It is not a clean either/or. A hiring manager clicks for 30 seconds; a pianist needs a reason to return. The same dial-first first-run serves both, because "rigor" is already one click deep (X-ray and Proof tab) and need not be the front door. The README and OG pitch ("a jazz reharmonization engine you can play"; "deterministic, property tests") currently speak to engineers; for pianists lead with what you hear. Decide explicitly which audience the metrics measure; if it's the userbase, the day-7 return rate is the number, not GitHub stars. Several STATE_OF_THE_UNION counts (17 rules, 9 claims) are also stale against the 22 rules now.

## Risks and weak evidence

- **Wow tune.** The only full-melody demo tune is an original nobody knows; the recognizable standards are chord-changes only, so the headline "every move is melody-checked" is shown where it can't impress. The rights decision is deliberate. Mitigation: promote iReal import to a first-60-seconds option so users reharm a tune they know (chords only, kept in the browser), and say plainly that melody checking applies where a melody exists.
- **No usage data.** GoatCounter and local counters are unread since 2026-11-27. The ranking comes from code and docs, not observed behaviour. Read them before you cut anything.
- **Daily is unaudited.** It is a separate site; its relation to the engine and its puzzle format were not inspected. A daily habit loop depends on it.
- **Thin catalog.** Rivals advertise 1,500-1,700 charts; three bundled tunes is a gap that import only partly closes.
- **Competition on the edges.** Jazzify (MIDI grading, April 2026, App Store only) is the nearest threat; watch it. Competitor evidence is vendor pages and review blogs, mostly secondary, and no real r/jazzpiano threads were retrieved.
- **Weak sources.** Hook Model critiques are blogs; Duolingo secondary figures are from blog or podcast summaries; onboarding time-to-value targets are SaaS vendor claims; persona-routing and choice-count evidence in music apps was not found; Hookpad-style ranking by popularity doesn't transfer, because the pedagogy is about ladder position.
- **Browser and audio.** Web MIDI is Chrome/Edge only; the Firefox fallback is untested; samples are hot-linked from three third-party hosts (self-hosting still open).

## Prioritized next steps

1. **Read your own numbers** (GoatCounter, local counters) and set one North Star: day-7 return, or share-link opens. Cheap and decisive.
2. **Make the dial the single call to action.** Unify the in-app hint and README on "Drag the dial," default the first-run to an original-then-reharm auto A/B, and cut the first screen to Study + Coach with the rest under "More tools."
3. **Solve the wow tune.** Put iReal import in the first-60-seconds path, and pick the hero ii-V-I demo around a tritone sub with an audible chromatic bass line.
4. **Wire Daily to the engine and make it the trigger.** One tune, one spot, one complete 2-minute action, a forgiving streak, a spoiler-free result glyph; inspect the Daily site first.
5. **Connect reharm to Coach explicitly:** each Daily or move-card ends with "Drill it in 12 keys" feeding SM-2; show a keys-mastered ring per rule.
6. **Ship the listen link and a before/after clip** for the r/jazzpiano and Shorts launch (MVP item 13), then tag v1.0.0.
7. **Defer** Catcher expansion, Hidden Line, melody-aware root search and new rule packs until the loop has day-7 data.

## Conclusion

The research does not argue for a new feature; it argues for subtraction and sequencing. The product already has the one thing competitors lack (a free, deterministic, melody-aware reharm you can hear and then drill), but it presents itself as an engineering showcase on a tune nobody recognizes, behind 18 controls. Duolingo's gains came from tuning one existing behavior, and Amplitude's data says the first week decides retention; both point to polishing the first two minutes and the daily return rather than adding a ninth mode.

The decision that matters is not the hook (the dial) but the audience. If v1 is for pianists, measure return visits and let the engineering rigor sit one click deep as proof. If it is for hiring managers, the current framing is already adequate, and you can stop worrying about retention. The repo currently promises both, and the unread counters are the cheapest way to find out which one is actually arriving.
