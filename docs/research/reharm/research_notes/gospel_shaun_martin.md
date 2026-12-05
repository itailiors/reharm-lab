# Gospel-jazz keyboard reharmonization (Shaun Martin and the church-musician tradition): candidate rules for the trainer

Method note: WebFetch could not reach hearandplay.com, pianowithjonny.com, pianogroove.com or thejazzpianosite.com from this session (DNS blocked by the network allowlist). Every finding below comes from search-engine result text for the cited page, not from reading the full page. Chord spellings, beat lengths and melody constraints in the "Replacement" lines are my translation into the engine's interval-relative format (marked as inference) unless the cited snippet itself gave the chords. No timestamps are reported, because no video was viewed.

## Q1. Which gospel techniques would a typical jazz rule set miss, and how do they encode as rules?

### Takeaway
Eight techniques have a checkable written source (mostly Hear and Play and PianoWithJonny, plus Pianote and PianoGroove). Four of them are clearly outside a standard jazz rule set: the 1-4 diatonic walk-up, the 4-5-b6-b7-1 "fancy ending", the 4-3-2-5-1 turnaround, and IV/V ("4 over 5"). Two more partly overlap with the engine: the 7-3-6 overlaps with secondary ii-V, and the #4°7 → I/5 overlaps with diminished passing chords. All are attributed to gospel players in general. Only the 7-3-6 (minor ii-V into vi) is tied to a Shaun Martin recording, and that comes from a third-party analysis.

### Cited Findings

**T1. "1-4 walk-up" (diatonic stepwise walk-up from I to IV; with variants "1-b7-4" and "1-2-4")**
- Hear and Play (Chuku Onyemachi) says gospel musicians use "a technique known to them as the walk-up to move step wise from chord 1, to chord 2, then to chord 3, and eventually to chord 4", notated "1 – (2 – 3) – 4". The C-major example walks up to F with passing chords over G, A and B in the bass. — [Hear and Play, "An In-Depth Breakdown Of The Classic 1-4 Walk-Up Chord Progression"](https://hearandplay.com/main/classic-1-4-walk-up-chord-progression/); all-keys version at [Hear and Play, "How to play the walk-up progression in all twelve keys"](https://hearandplay.com/main/how-to-play-the-walk-up-progression-in-all-twelve-keys/)
- A related Hear and Play lesson lists a "1-b7-4" variant used "as a worship transition", and a "1-2-4" variant. — [Hear and Play, "A Dozen Ways Of Playing A Spicier 1-4 Chord Progression"](https://www.hearandplay.com/main/a-dozen-ways-of-playing-a-spicier-1-4-chord-progression)
- PianoWithJonny describes the same idea as stepwise motion in the bass from a 1-chord (F) to a 4-chord (Bb). — [PianoWithJonny, "Amazing Grace Gospel Style"](https://pianowithjonny.com/piano-lessons/amazing-grace-gospel-style/)
- Trigger: I for 1 bar (or longer) → IV.
- Replacement (inference; relative to the target IV = "4"): `[I (bar 1, beats 1-2)] → ii7 (beat 3) → iii7 (beat 4) → IV`. Written relative to the target: `5 → 6m7 → 7m7 → target`. Variant: `I → bVII (beats 3-4) → IV`, which relative to the target is `5 → 4 → target` (a plagal "IV of IV" approach).
- Melody constraints (inference): over ii7 and iii7, the target-relative notes b2/#4 are fine because they are diatonic. A melody holding the tonic's 4th (the target's 1) on beat 4 clashes with iii7 (b9 against its root). For the 1-b7-4 variant, the key's leading tone (the target's #4/M3 of I) clashes with bVII.
- Level: L1 for the walk-up, L2 for the 1-b7-4 variant.
- Frequency: Hear and Play calls it "the classic" 1-4 walk-up. Gospel players use it very widely; this is attributed to gospel players in general, not to Martin.

**T2. "4-5-b6-b7-1" fancy ending (bVI-bVII-I approach that replaces the final I)**
- Hear and Play: "the 4-5-b6-b7-1 chord progression can be used to give a song a fancy ending", "used to substitute chord 1 at the end of a song". The worked example is in C; the snippet cut off before the chords. — [Hear and Play, "The Application Of Common Chord Progressions In Gospel Music"](https://www.hearandplay.com/main/the-application-of-common-chord-progressions-in-gospel-music)
- Trigger: the final tonic of a song or section (I sustained for 1 to 2 bars after V or after a plagal approach).
- Replacement (inference; target = final I): `IV (2 beats) → V (2 beats) → bVI (2 beats) → bVII (2 beats) → I`, which is relative to the target as `4 → 5 → b6 → b7 → target`. It replaces the 2 bars before the final I. Natural triads or major-7th/add9 colours are typical; the snippet does not show the qualities.
- Melody constraints (inference): the key's 3 (E in C) breaks bVI (it is the #5 over Ab). The key's 6 and 7 (A, B) break bVI and bVII. Melody notes 1, 4, 5 and b3/b7 blue notes are safe.
- Level: L2.
- Frequency: a common ending device. Note that the engine's backdoor rule (bVII7 → I) covers only the last link. This rule is the full major-triad bVI-bVII-I ("Mario cadence") chain, which jazz rule sets rarely encode.

**T3. "4 over 5" / IV/V ("gospel V", V9sus4) in place of V7**
- Pianote describes, in a gospel lesson, playing "the IV chord over the fifth note of the scale … essentially a slash chord" as part of a walk-down ending. — [Pianote, gospel chord progressions lesson](https://www.pianote.com/blog/?p=5483)
- PianoWithJonny: "Gospel pianists favor the V9sus4 sound as in measure 25 (C9sus4)" in a gospel reharmonization of Amazing Grace in F. — [PianoWithJonny, "Amazing Grace Gospel Style"](https://pianowithjonny.com/piano-lessons/amazing-grace-gospel-style/)
- Trigger: V7 → I at a cadence (especially a phrase end).
- Replacement (inference; target = I): `V7 → IV/V (= V9sus4, e.g. F/G or Fmaj7/G in C) → I`. Relative to the target: `IV/5 → target` (or `IVmaj7/5`). Span: the whole V7 bar or its last 2 beats.
- Melody constraints (inference): the key's 7 (leading tone, the M3 of V) clashes with the sus4 (key's 1) inside IV/V. If the melody sits on the leading tone, keep V7 or resolve the sus on beat 3. A melody on 1, 4 or 6 of the key fits IV/V well.
- Level: L1.
- Frequency: very common in contemporary gospel and gospel-jazz. Attributed to gospel pianists in general.

**T4. "7-3-6" (viiø7 → III7 → vi; minor ii-V-i into the relative minor)**
- Hear and Play defines the 7-3-6 as a move from the seventh scale tone to the third to the sixth: "7" is half-diminished, "3" is an altered dominant, "6" is minor 7th. It "prepares us for the final 6-2-5-1 turnaround". — [Hear and Play, "Essential chord progressions every gospel musician must [be] familiar [with]"](https://www.hearandplay.com/main/essential-chord-progressions-every-gospel-musician-must-familiar)
- **Shaun Martin-specific (third-party analysis):** in "The Yellow Jacket" (Shaun Martin, *7Summers*, 2015, key of D, 3/4), PianoWithJonny reports that "these chords form a minor ii∅7–V7–i7 progression in B minor (C♯∅7–F♯7–Bm7)", calling it "a staple chord progression of contemporary gospel music". In D major that is exactly 7-3-6. — [PianoWithJonny, "How to Play Piano Like Shaun Martin (Snarky Puppy)"](https://pianowithjonny.com/piano-lessons/how-to-play-piano-like-shaun-martin-snarky-puppy/); quick-tip version [pianowithjonny.com/?p=19193](https://pianowithjonny.com/?p=19193)
- Trigger: arrival on vi, or a plain I-vi-ii-V turnaround where the I bar can be repurposed.
- Replacement (inference; target = vi): `[I bar] → viiø7 (2 beats) → III7(b9/#5) (2 beats) → vi7`, which is relative to the target as `iiø7 → V7alt → target`. Full gospel chain: `viiø7 → III7 → vi7 → ii7 → V7 → I` (7-3-6-2-5-1).
- Melody constraints (inference): the key's 4 (the target's b6) and the key's 1 (the target's b3) are fine. The key's 5 (the target's b7) is fine on III7 as #5. A melody holding the key's 3 (the target's 5) is fine. A melody on the key's #5 is fine; the plain 5 over the III7 bar is OK as #5 if the engine allows altered dominants.
- Level: L2 (L3 with the full 7-3-6-2-5-1).
- **Overlap warning:** if the engine already has "secondary ii-V into any diatonic target", this is a special case. The gospel-specific part is the naming and the habitual placement (a lead-in to 6-2-5-1 replacing a static I).

**T5. "4-3-2-5-1" turnaround (descending diatonic turnaround in place of I-vi-ii-V)**
- Hear and Play (Chuku Onyemachi) describes a turnaround that goes to the 4-chord and heads back to the 1-chord "through the 3-chord, 2-chord, and 5-chord". — [Hear and Play, "Who else wants to stop playing regular turnaround progressions?"](https://hearandplay.com/main/who-else-wants-to-stop-playing-regular-turnaround-progressions/)
- Trigger: a plain 2-bar I-vi-ii-V turnaround.
- Replacement (inference; target = I): `IV (2 beats) → iii7 (2 beats) → ii7 (2 beats) → V7 (2 beats) → I`. Relative to the target: `4 → 3m7 → 2m7 → 5(7) → target`. It replaces I-vi-ii-V (2 bars).
- Melody constraints (inference): the key's 7 on beats 1-2 clashes with IV (#11; tolerable only as a maj7#11 colour). The key's 4 on the iii7 beat (b9 of iii) breaks it.
- Level: L1/L2.
- Frequency: a common gospel turnaround, attributed generally.

**T6. Minor plagal / "borrowed 4" (IV → iv → I), plus other parallel-minor borrowings**
- Hear and Play: the borrowed 4-chord (F minor in C) "anchors many gospel progressions and worship transitions". The lesson lists borrowed chords from the parallel minor, including the D diminished triad (ii°, in a 2-5-1) and G minor (v). The fourth chord was not readable in the snippet. — [Hear and Play, "Top 4 Chords Gospel Musicians Always Borrow From The Parallel Minor Key"](https://www.hearandplay.com/main/top-4-chords-gospel-musicians-always-borrow-from-the-parallel-minor-key); related: [gospel.hearandplay.com, "Here Are Borrowed Chords Gospel Musicians Cannot Do Without"](https://gospel.hearandplay.com/main/borrowed-chords-gospel-musicians-cannot-without/)
- Theory definition of the minor plagal cadence (iv instead of IV before I; modal interchange). — [Wikipedia, "Plagal cadence"](https://en.wikipedia.org/wiki/Plagal_cadence)
- Trigger: IV → I (an "amen" ending or worship transition), 2 bars.
- Replacement (inference; target = I): `IV (2 beats) → iv(6) or ivm(maj7)/ivm6 (2 beats) → I`. Relative to the target: `4 → 4m6 → target`. Borrowed-2 variant: `ii° (or iiø7) → V7 → I` in major.
- Melody constraints (inference): the key's 6 (A in C, the M3 of IV) breaks iv, which has Ab. The key's 3 held over iv acts as the maj7 of iv: allowed only if the engine accepts ivm(maj7). Notes 1, 4 and b6 are safe.
- Level: L1.
- Frequency: very common. Jazz rule sets often have it under "modal interchange"; check whether the engine already has it.

**T7. "#4 diminished → I/5" (cadential I6/4 resolution, often extended into 6-2-5-1) and the "3-4-#4-5" turnaround**
- Hear and Play: the #4°7 (F#°7 in C) "resolves to the 1-chord in the key over the 5 on the bass"; the lesson suggests extending the resolution with a 6-2-5-1. — [Hear and Play, "The extended resolution of the #4 diminished seventh chord"](https://www.hearandplay.com/main/the-extended-resolution-of-the-4-diminished-seventh-chord)
- Hear and Play also has a "3-4-#4-5" turnaround that it calls fanciful and used especially in traditional gospel. This came from search summary text; I could not pin it to one URL. The candidates were [Hear and Play post 14510](https://hearandplay.com/main/wp-json/wp/v2/posts/14510) and the walk-up lessons above. Treat this as partially verified.
- Shaun Martin connection (voicing/inversion only): in "The Yellow Jacket", the I chord in first inversion (D/F#) produces parallel 10ths between bass and melody; "the 1 chord often appears in first inversion" in contemporary gospel. — [PianoWithJonny, "How to Play Piano Like Shaun Martin"](https://pianowithjonny.com/piano-lessons/how-to-play-piano-like-shaun-martin-snarky-puppy/)
- Trigger: IV (1 bar) → I, or I → V in a turnaround.
- Replacement (inference; target = I): `I/3 (beats 1-2 of prior bar) → IV (2 beats) → #iv°7 (2 beats) → I/5 → (vi7 → ii7 → V7 → I)`. Relative to the target: `target/3 → 4 → #4°7 → target/5`.
- Melody constraints (inference): the key's 4 (F) held into the #iv°7 beat clashes with the F# root. The key's 5 is fine, and so is the key's 6 (the °7's dim7).
- Level: L2.
- **Overlap warning:** the engine excludes "diminished passing chords". The new part is the slash-chord bass line (I/3, I/5) and the cadential I6/4 → 6-2-5-1 extension. Encode it as a bass-line rule only if the engine supports slash chords.

**T8. "Shout" changes (fast church shout: I with a quick vi(6) → IV → I cycle)**
- PianoGroove: shout music is played "when the spirit ran high", with the same left-hand pattern as a gospel-blues shuffle at much faster tempos. Its "War Cry" variation moves to the minor VI chord ("G-6 in the key of Bb"), then to IV, and back to I. Denominations vary their shout changes. — [PianoGroove, "Holy Shout Music Tutorial"](https://www.pianogroove.com/blues-piano-lessons/holy-shout-music-tutorial/)
- Trigger: static I for 2 or more bars at fast tempo (shout or praise break).
- Replacement (inference; target = I): `I (1 bar) → vi6 (1 bar) → IV (1 bar) → I`. Relative to the target: `target → 6m6 → 4 → target`.
- Melody constraints (inference): the key's 7 breaks vi6 and IV. Shout melodies are typically blues/pentatonic (1, b3, 3, 5, 6), and those fit.
- Level: L2. Frequency: specific to the shout/praise-break context. The exact changes are described as varying by denomination.

### Inferences
- The strongest "jazz-set-misses" candidates for the engine are T1 (1-4 walk-up), T2 (4-5-b6-b7-1 ending), T3 (IV/V for V7), T5 (4-3-2-5-1) and T8 (shout changes). They are diatonic or borrowed-triad chains that jazz pedagogy rarely names as substitution rules.
- T4 (7-3-6) is the only technique documented on a Shaun Martin recording, and only via PianoWithJonny's analysis of "The Yellow Jacket". In a jazz engine it may reduce to an existing "secondary minor ii-V" rule.
- Hear and Play numbers chords by scale degree ("1-4", "7-3-6", "4-5-b6-b7-1") of the key, not of the target. To make these transpose, the engine should anchor each rule on its resolution chord (target = I, vi or IV) as shown above.

### Gaps
- No Shaun Martin masterclass or clinic with reharmonization content was found in searches. No Open Studio course by Shaun Martin turned up: Open Studio's "Elements of Gospel Piano" is taught by **Peter Martin**, not Shaun ([Open Studio, "Elements of Gospel Piano"](https://www.openstudiojazz.com/courses/elements-of-gospel-piano/)). The user should not cite a "Shaun Martin Open Studio course" without finding one directly.
- A Bandcamp Daily interview exists ([Bandcamp Daily, Shaun Martin interview](https://daily.bandcamp.com/features/shaun-martin-focus-interview)), but it was not read, so its harmonic content is unknown.
- **Unverified (no checkable source found):** "Thomas Whitfield chord" (searches gave only biography: Whitfield's sound is described as "the predominant aural aesthetic of contemporary gospel music" by [ChoralNet](https://choralnet.org/archives/635780), with no chord definition), the "Holy chord", the "Fred Hammond turnaround", "back-cycling", Shaun Martin's quartal/cluster reharm over static chords, chromatic-mediant/half-step key shifts via bVI/bVII in praise breaks (Emastered mentions augmented 7th chords for gospel key changes, [Emastered](https://emastered.com/blog/gospel-chords), but this was not checked in detail), the "6-5-4 descending sus chain", and Snarky Puppy "Lingus"/"Family Dinner" solo transcriptions.
- A search result claimed Shaun Martin "died in 2024". I could not verify this and it should not be repeated without a primary source.
- The exact chord qualities in T1, T2, T5 and T7 come from snippets or inference. Someone should open the Hear and Play pages, which this session's network blocked, to confirm the qualities (for example, whether the T2 example uses triads or maj7 chords).
- Academic sources: the only ones found were Idella Johnson's Pittsburgh dissertation on gospel piano 1926–1960 ([d-scholarship.pitt.edu/9095](https://d-scholarship.pitt.edu/9095/)) and Barbara Baker's 1978 University of Maryland study, which reports "transitional diatonic" progressions ([UMD DRUM](https://api.drum.lib.umd.edu/server/api/core/bitstreams/d7fd3a4f-5164-4658-b771-c8877d1369da/content)). Neither was read, and neither covers modern (post-1980) gospel-jazz reharmonization.
- Frequency claims are qualitative (from how the sources describe each technique). No corpus counts exist in the sources found.
