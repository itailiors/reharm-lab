# Neo-soul / modern jazz-R&B reharmonization techniques missing from a standard jazz rule set

Scope note: the brief excludes tritone sub, backdoor ii–V, chromatic ii–V approach, diminished passing chords and Coltrane changes. Spellings below are relative to the target chord (I = tonic of the target). Worked examples are in C.

**How the research went (read first):** WebSearch worked, but every WebFetch failed with DNS errors because the session's network allowlist blocks the hosts (scribd.com, goodreads.com, gmth.de, richpellegrin.com, hooktheory.com, motifkit.com). So **no primary page was read in full.** Every "Cited Findings" item comes from search-engine result summaries. Treat these as pointers to the source, not as quotations checked against it. No YouTube video was watched, so **no timestamps are reported**. The one timestamp below (4:21) is second-hand, from a blog summary in a search result. Each technique has a verification grade:
- **V-strong**: a peer-reviewed or encyclopedic source names the technique.
- **V-weak**: only educator, blog or aggregator pages support it.
- **Unverified**: no checkable source was found.

---

## 1. Negative-harmony dominant: V7 → ivm6 (Jacob Collier / Ernst Levy) — V-strong for the mapping, V-weak for neo-soul usage

### Takeaway
Negative harmony reflects every note across the axis between the minor and major third of the key (Eb/E in C). Under that reflection G7 becomes Fm6. This is a fixed pitch mapping, so it fits a transposing rule engine well.

### Cited Findings
- In C, negative harmony turns G7 into Fm6. G B D F reflect to C Ab F D. Collier puts the axis between the minor and major third (Eb and E in C) — [Wikipedia: Negative harmony](https://en.wikipedia.org/wiki/Negative_harmony); [Michael Fluegel, Short Facts about Negative Harmony](https://www.michaelfluegel.de/negative-harmony.html); [Opus Science Collective](https://www.opussciencecollective.com/post/the-harmonic-upside-down-negative-harmony)
- Origin: Ernst Levy, *A Theory of Harmony*. The term "negative harmony" does not appear in Levy's text. Wikipedia says Steve Coleman coined it and Jacob Collier popularized it on YouTube. Other sources give Collier more credit and trace the idea back through Riemann, Rameau and Zarlino — [Wikipedia: Negative harmony](https://en.wikipedia.org/wiki/Negative_harmony); [Project MUSE book entry](https://muse.jhu.edu/book/133868). The sources disagree on who coined the term.
- One analysis says Fm6 is not the same as G7, but its tension is "reasonably comparable" — summary of [jazzmodes, Negative harmony part 2](https://jazzmodes.wordpress.com/2017/09/11/negative-harmony-part-2/) and related pages (search result only).
- Collier's interview with June Lee on negative harmony went viral, according to a Hack Music Theory blog post. A second-hand summary places the melodic explanation at **4:21** in the follow-up video. I did not watch the video and the blog page would not load — [Goodreads mirror of Hack Music Theory blog](https://www.goodreads.com/author_blog_posts/15362410-jacob-collier-negative-harmony-how-to-write-a-negative-melody).
- Collier's own site has an FAQ on his harmony — [jacobcolliermusic.com/faq](https://jacobcolliermusic.com/faq/) (not read).

### Inferences (rule proposal)
- **Mapping:** reflection n → (7 − n) mod 12, with C = 0. Computed: Cmaj7 → Abmaj7; Dm7 → Gm7; G7 → Fm6 (= Dm7b5, the same pitch set); G9 → Fm6 + Bb.
- **Rule A, "negative dominant"** (L3). Trigger: V7 resolving to I (major key), with V lasting ≥ 2 beats. Replacement: V7 → ivm6 (or iiø7) for the same span, then I. Same beat length.
- **Rule B, "negative ii–V"** (L4). Trigger: ii7–V7–I. Replacement: ii7 → vm7, V7 → ivm6, then I. Both chords keep their original lengths. (Applying the axis to the tonic too would give bVImaj7. Keep the tonic unreflected so the target chord does not change.)
- **Melody constraints** (relative to I). Over ivm6:
  - Melody 6 (A in C) breaks it: it is a natural 3 against Ab.
  - Melody 7 (B) is risky: #11 of F, and the leading tone is lost.
  - Melody 1, 2, 4, 5 and b6 are safe.
  - Over vm7: melody 7 (B against Bb) breaks it.
- **Frequency:** as a heard sound, ivm6/iv-minor → I is common in gospel and R&B (the "minor plagal" cadence). Reharmonizing V7 specifically as negative harmony is a Collier-era, educator-driven idea and rare on records. The engine may already have minor iv as modal interchange; Rule A differs because it **replaces the dominant**.

### Gaps
- I could not read the June Lee interview or its transcript, and I did not watch the video. Its title, the timestamps and the exact examples Collier gives are unconfirmed.
- I found no transcription showing Glasper, Poyser or other Soulquarians using negative harmony by name.

---

## 2. "Minor v": V7 → vm7/vm9 (Dorian/Mixolydian-modal dominant) — V-weak

### Takeaway
Neo-soul and R&B often swap the dominant V7 for a minor v7/v9. This softens the cadence and keeps the music modal. Only blogs and forums support it; I found no transcription of a named neo-soul keyboardist doing it.

### Cited Findings
- A minor v7 has no tritone, so it lacks the tension of V7 → I. The resolution is softer and more modal — summary of [Tony Conniff blog](https://tonyconniff.com/?p=2996) and [KVR forum, "Neo soul chords?"](https://www.kvraudio.com/forum/viewtopic.php?p=3225204) (search result only).
- A forum post: "a lot of tunes that are i-i-iv-v; note that the V chord is a v". The same summary notes Alicia Keys' "Fallin'" as a minor i–iv–v example — [KVR forum](https://www.kvraudio.com/forum/viewtopic.php?p=3225204); [emastered neo-soul guide](https://emastered.com/blog/neo-soul-chord-progressions) (search result only).
- A blog post on "Mercy" says that when the song reaches the V chord "it's unexpectedly a minor chord – not what the ear expects in what sounds like a major blues" — [tonyconniff.com/?p=2996](https://tonyconniff.com/?p=2996) (search result only; the summary was garbled and named Ne-Yo, so the exact song and version are uncertain).
- The same genre guide stresses that neo-soul also "loves" dominant sevenths, so v and V7 are used interchangeably depending on feel — [emastered](https://emastered.com/blog/neo-soul-chord-progressions).

### Inferences (rule proposal)
- **Rule** (L2). Trigger: V7 → I, or V7 at a phrase end/turnaround in a major key. Replacement: V7 → vm9 (vm7) for the same span. Optionally ii7–V7 → ii9–vm9.
- **Melody constraints:** melody 7 (leading tone, B in C) breaks it. Melody b9/#9/b13 alterations (Ab, Bb used as #9 colour, Eb) also break it, because they are dominant-only. Melody 2, 4, 5 and 6 (A = 9 of Gm9) are safe.
- **Frequency:** heard often in R&B, neo-soul and gospel-influenced pop. Least risky of these rules, so put it at L2.

### Gaps
- I found no checkable transcription of Glasper, Poyser, Cory Henry or BIGYUKI playing vm9 for V7 in a named recording.

---

## 3. "IV/V" or 9sus dominant: V7 → IVmaj7/V (= V9sus4/V13sus) — V-weak

### Takeaway
Gospel and neo-soul keyboardists routinely replace V7 with the IV chord over the V bass (Fmaj7/G or F/G in C). This makes a suspended dominant that resolves "gently rather than urgently". It changes the chord symbol, so it counts as a rule rather than a voicing.

### Cited Findings
- Suspended dominants, "especially the 9sus4 polychord, replace the sharp pull of a normal V7 with a wide, breathing colour that resolves gently rather than urgently" — summary of [howtowritebettersongs neo-soul progressions](https://www.howtowritebettersongs.com/chord-progression-neo-soul/) / [thesonicsecrets neo-soul & gospel progressions](https://thesonicsecrets.com/songwriting/neo-soul-chord-progressions/) (search result only; which of the two pages said it was not stated).
- Fmaj7/G = G bass with F A C E = 7, 9, 11, 13 of G, so it acts as a dominant-function sus sound. This analysis came from the search engine, not from a cited page.

### Inferences (rule proposal)
- **Rule** (L2). Trigger: V7 (any span ≥ 2 beats), especially at a phrase end or before I. Replacement: V7 → IVmaj7/V (or IV/V, ii9/V). Optional split: 2 beats V9sus + 2 beats V7(b9). Melody check on the second half is the same as for V7.
- **Variant** (L2). Trigger: ii7–V7 (1 bar). Replacement: ii9/V for the whole bar, so the ii–V becomes a single sus chord. A "ii–V collapsed to sus" rule.
- **Melody constraints:** melody 7 (B) breaks IVmaj7/V: a half step against C, and the sus is cancelled. Melody 3 (E = 13), 1 (C = 11), 2 (D = 5), 4 (F = b7) and 6 (A = 9) are safe. Melody b9 (Ab) or #9 (Bb) break it.
- **Frequency:** very common in gospel, R&B and neo-soul. Arguably the most-heard neo-soul dominant treatment.

### Gaps
- I found no PianoWithJonny or Open Studio lesson page specifically on IV/V and could not fetch one. The PianoWithJonny URL that came up ("[4 steps to play neo soul chords on piano](https://pianowithjonny.com/piano-lessons/4-steps-to-play-neo-soul-chords-on-piano/)") was not read.

---

## 4. Glasper "cyclic slides": third-chain approach to the tonic (ii–IV–vi–I; minor bII–iv–VI–i) — V-strong for the framework, unverified for the exact progression

### Takeaway
A peer-reviewed article analyses Glasper's harmony as motion through interlocking cycles of thirds (ic3/4 cycles). It uses "slide" transformations, which are equivalent to Callender's (2007) Slide, and it notes that Glasper often avoids ii–V–I. A related Eastman document reportedly gives model "slides" as ii–IV–vi–I (major) and bII–iv–VI–i (minor). This is the most Glasper-specific, checkable source found.

### Cited Findings
- Ben Baker, "A Cyclic Approach to Harmony in Robert Glasper's Music," *Theory and Practice* 44 (2019) — [academia.edu listing](https://www.academia.edu/95628265/A_Cyclic_Approach_to_Harmony_in_Robert_Glaspers_Music_Theory_and_Practice_44_2019_); [Scribd copy](https://www.scribd.com/document/710058237/BAKER-CyclicApproachHarmony-2019). From the search summary:
  - Glasper's compositions "prioritize major and minor seventh chords while deviating from conventional ii-V-I progressions".
  - "the ic3/4 cycle provides a framework for understanding Glasper's harmonic and melodic structures".
  - "cSLIDE transformations facilitate the movement between cyclic subsets".
  - The head of **"North Portland"** uses ic3/4 cyclic slides "essentially equivalent to Callender's (2007) Slide transformation".
  - For **"Rise and Shine"** there is "a downward traversal from F-major tonic harmony through submediant and supertonic harmonies".
- Ben Baker (Eastman), "Glasper Harmony" (Scribd). The search summary reports chord-progression "slides": "major: ii IV vi I ... minor: bII iv VI i" — [Scribd 540632532](https://www.scribd.com/document/540632532/GlasperHarmony). The fetch failed and its status (thesis or handout) is unclear.
- Rich Pellegrin, "Harmony versus Voicing: Modeling Local-Level Salience and Stability in Jazz after 1960," *ZGMTH* (2022). It uses a Glasper improvisation and separates "harmonies" (the unrealized changes) from "voicings" — [gmth.de](https://www.gmth.de/zeitschrift/artikel/1162.aspx); [ResearchGate](https://www.researchgate.net/publication/362160763_Harmony_versus_Voicing_Modeling_Local-Level_Salience_and_Stability_in_Jazz_after_1960). Which Glasper track it analyses was not stated in the result.

### Inferences (rule proposal)
- **Rule A, "ascending third-chain into I"** (L3). Trigger: ii7–V7–Imaj7, or 2 bars of anything resolving to Imaj7. Replacement over the 2 bars before I: iim7 (2 beats) – IVmaj7 (2 beats) – vim7 (4 beats, or 2 + 2), then Imaj7. Each root rises a third and the chord qualities stay diatonic. In C: Dm7–Fmaj7–Am7–Cmaj7.
- **Minor version** (L3). Before i: bIImaj7 – ivm7 – bVImaj7 – im7. In C minor: Dbmaj7–Fm7–Abmaj7–Cm7.
- **Rule B, "descending third traversal from tonic"** (L2–L3). Trigger: static Imaj7 for 2+ bars. Replacement: Imaj7 → vim7 → iim7 (→ back to I or on to the next target). This follows Baker's "Rise and Shine" description.
- **Melody constraints** for the ascending chain:
  - Melody 4 (F) over vim7 is b6, so it breaks.
  - Melody 7 (B) over IVmaj7 is #11, which is OK.
  - Melody 1 over iim7 is 7, which is OK.
  - For the minor chain: melody natural 2 (D) over bIImaj7 is maj7, OK; melody 5 (G) over bIImaj7 is #11, OK; melody natural 6 (A) breaks bVImaj7 and ivm7.
- **Frequency:** a signature Glasper compositional sound (Baker), heard less often as an ad-hoc reharm of standards. Callender's Slide on triads (C major ↔ C# minor, sharing the third) could become an L4 rule (I → #im), but I found no Glasper-specific example.

### Gaps
- I could not open Baker 2019, so measure numbers, the album for "North Portland" and "Rise and Shine" (from memory I believe it is on *Double-Booked*, 2009, but this is unverified) and the exact chord symbols are unconfirmed.
- I could not confirm the ii–IV–vi–I / bII–iv–VI–i "slides" in the primary document.

---

## 5. Parallel planing of maj7(#11) / m9 by whole step over a static chord — V-weak

### Takeaway
Educator sources describe neo-soul planing: the same rich chord shape slides to a new root with no cadence between them. The cited example is maj7#11 moved down a whole step. "Stepping down/up a whole tone" also appears as a named technique in a neo-soul keyboard course.

### Cited Findings
- Planing is "sliding the same rich chord shape to a new root with no real cadence"; example: a major 7th with a raised 11th moved down a whole step — summary of [Motifkit neo-soul progressions](https://motifkit.com/neo-soul-chord-progressions/) (fetch blocked; search result only).
- The course "Fundamentals of Neo Soul" lists "stepping down a whole tone" and "stepping up a whole tone" among its techniques — [music-courses.com](http://www.music-courses.com/Instrument-Courses/Keyboard-Lessons/Fundamentals-of-Neo-Soul/p-74-103-158/) (search result only).
- The m9 (1-b3-5-b7-9) is called "the heart of the genre" — [Orange Candy Music](https://orangecandymusic.com/neo-soul-progressions-learn-neo-soul-chord-progressions-by-instinct-not-theory/); [Beatkey](https://beatkey.app/how-to-make-neo-soul-music) (search result only).

### Inferences (rule proposal)
- **Rule A, "maj7#11 whole-step planing"** (L3). Trigger: static Imaj7 for ≥ 2 bars. Replacement: bar 1 Imaj7(#11), bar 2 bVIImaj7(#11), and for 4 bars repeat. In C: Cmaj7#11 | Bbmaj7#11.
- **Rule B, "m9 whole-step planing"** (L3). Trigger: static im7 (or iim7) for ≥ 2 bars. Replacement: im9 | bviim9 (or im9 | iim9 going up).
- **Melody constraints** for Rule A:
  - Melody 7 (B) breaks bVIImaj7: it is b9 against the Bb root.
  - Melody 3 (E) is #11, OK.
  - Melody 1 (C) is 9, 2 (D) is 3, 5 (G) is 13 and 6 (A) is maj7, all OK.
  - Melody 4 (F) is 5, OK.
- **Melody constraints** for Rule B over bviim9 (Bbm9 in C minor): melody 2 (D) is the natural 3 against Db, so it breaks.
- **Frequency:** a common texture in neo-soul and lo-fi. In standards reharm it shows up mostly in intros and vamps.

### Gaps
- I found no named Glasper, Poyser or Kiefer recording that demonstrates whole-step planing.
- I did not check minor-third planing (also asked about) against any source.

---

## 6. Minor-iv colour with half-step voice leading (IVmaj9 → ivm9) — V-weak; may already exist in the engine as modal interchange

### Takeaway
Neo-soul guides name the IVmaj9 → ivm9 move, with the 3rd and 6th of the chord sliding down a half step, as a core sound. It overlaps with standard jazz modal interchange, so check for duplication.

### Cited Findings
- One guide shows Fmaj9 → Fm9: A and E each drop a half step while G stays as a common tone — summary of [veena.studio neo-soul progressions](https://veena.studio/make/neo-soul-chord-progressions) / [drumloopai](https://www.drumloopai.com/blog/neo-soul-chord-progressions/) (search result only).
- Neo-soul uses m9, m11, dominant 9 and 13, "often borrowed from the parallel minor or approached by a half step" — same search summary.

### Inferences (rule proposal)
- **Rule** (L2). Trigger: IVmaj7 for ≥ 1 bar resolving to I. Replacement: IVmaj9 (first half) → ivm9 (second half) → I.
- **Melody constraints:** melody 6 (A) breaks ivm9 (natural 3 against Ab). Melody 3 (E) over ivm9 is the maj7, a clash, so treat it as breaking.
- **Frequency:** very common.

### Gaps
- None of the primary sources ties this to a named neo-soul keyboardist.

---

## 7. Modal "Dorian tonic" vamp: static minor (or major) tonic → im9 – IV9 two-chord loop — V-weak, with a source discrepancy

### Takeaway
A static tonic becomes a two-chord Dorian vamp (im9 – IV9). Educators name this as a signature neo-soul move. Glasper's pop/Radiohead reharms over repeating vamps are widely described but were not verified here.

### Cited Findings
- Beatkey names "the im9–IVmaj9 Dorian vamp" as a signature neo-soul move — [Beatkey](https://beatkey.app/how-to-make-neo-soul-music) (search result only). **Discrepancy:** diatonic Dorian IV is a dominant 7 (in D Dorian, G B D F = G7), not a maj7. Either the summary is wrong or the page uses a non-diatonic IVmaj9. The Dorian-consistent spelling is IV9 or IV13.
- A live review of Glasper says that on "Always Shine" "a beat kicks in, the jazz melodies vanish, and Glasper plays a strict hiphop loop". This supports loop/vamp-based practice, though not a specific chord rule — [The Stranger](https://www.thestranger.com/music/we-got-the-jazz-15147389/) (search result only).
- Glasper says his harmony came out of church, mixing gospel and jazz harmonies — summary of [Wikipedia: Robert Glasper](https://en.wikipedia.com/wiki/Robert_Glasper).

### Inferences (rule proposal)
- **Rule** (L2). Trigger: static im7 for ≥ 2 bars. Replacement: im9 (1 bar) | IV9 or IV13 (1 bar), repeated.
- **Major-key L3 variant.** Trigger: static Imaj7 for 4 bars. Replacement: a four-chord loop such as Imaj9 | iiim7 | vim9 | IVmaj9. This is unverified: no source found.
- **Melody constraints** for the im9–IV9 vamp: melody b6 (Ab in C minor) breaks IV9, a half step against the 5th (G). Melody natural 7 (B) breaks im9.
- **Frequency:** im9–IV9 is ubiquitous in neo-soul and funk vamps.

### Gaps
- Robert Glasper's *Black Radio* / *In My Element* reharms, the Radiohead "Everything in Its Right Place" cover and Erykah Badu's "On & On" were searched but not verified. Crowd-sourced chord sheets for "On & On" disagree on the key (E minor, B, Bb minor) — [Chordify](https://chordify.net/chords/erykah-badu-songs/on-and-on-chords); [Yousician](https://yousician.com/chords/on--on/61ca65f823d36d6e39ba2c02/); [ChordU](https://chordu.com/chords-tabs-erykah-badu-on-on-+-on-live-at-red-bull-music-academy-madrid-id_bx_RI28cWWQ).

---

## Rejected / unverified candidates and source-quality notes

### Takeaway
Several of the suggested candidates could not be tied to a checkable source. They should be marked "unverified" in the engine, or held back until someone reads a primary source.

### Cited Findings
- **D'Angelo, "Untitled (How Does It Feel)":** no scholarly analysis was found. Fan transcriptions conflict on the key and chords:
  - [Piano Couture](https://piano-couture.com/untitled-how-does-it-feel/) has a D centre: F#m7, B7, Em9, Asus…
  - [Chordify](https://chordify.net/chords/dangelo-untitled-how-does-it-feel-aft3rth0ught) has G major: Am7, Gmaj7, C7, D.
  - [Khmerchords](https://www.khmerchords.com/en/d039angelo/untitled-how-does-it-feel) has A7sus4, G6, C9, Dadd9.
  - Wikipedia confirms only that it is in 6/8 — [Wikipedia](https://en.wikipedia.org/wiki/Untitled_(How_Does_It_Feel)). Do not encode a rule from this song.
- **"Dilla" half-step-above slip chords:** search found only the half-step-**below** diminished approach (excluded by the brief) and a YouTube video "10 J Dilla Chord Progressions To Learn" whose content I could not see — [YouTube](https://www.youtube.com/watch?v=8_taCHoY24E). One source says Dilla used Jackson 5 seventh chords on "Time: The Donut of the Heart" (search result only). The half-step-above slip is **unverified**.
- **Chromatic-mediant maj7 shifts (Imaj7 → bIIImaj7 / bVImaj7):** no source specific to neo-soul was found. Negative harmony does yield Imaj7 → bVImaj7 (see section 1). Baker's ic3/4-cycle framework is the closest academic support, but I could not confirm exact mediant maj7 moves. **Unverified.**
- **maj7#11 / Lydian for a dominant (V7 → bIImaj7#11 etc.):** Wikipedia notes "replacing a G7 with a Db major 7 chord" — [Wikipedia: Harmonization](https://en.wikipedia.org/wiki/Harmonization). That is a tritone-sub relative, so it is partly covered by the excluded tritone-sub rule.
- **Caution on genre tutorials:** a jazzguitar.be forum user notes that many "neo soul" tutorials reduce to "do a root position drop 2 minor 7" — [jazzguitar.be forum](https://www.jazzguitar.be/forum/comping-chords-chord-progressions/34012-neo-soul-nujazz-help.html).
- **Clarkson thesis:** a Bates College honors thesis by Ian Clarkson has a chapter on Glasper's hip-hop-inflected jazz — [core.ac.uk PDF](https://core.ac.uk/download/230694888.pdf). Not read; its harmonic depth is unknown.

### Inferences
- Priority for the engine, by evidence strength × likely novelty versus a jazz rule set:
  1. Negative dominant (V7 → ivm6): L3, mapping well sourced.
  2. Glasper third-chain slides: L3, academic source.
  3. IV/V sus dominant: L2.
  4. Minor v: L2.
  5. Whole-step maj7#11 planing: L3.
  6. Dorian im9–IV9 vamp: L2.
  7. IVmaj9 → ivm9: L2. Probably a duplicate of existing modal interchange.

### Gaps
- The network allowlist blocked every fetch. To upgrade these grades, someone needs to read Baker 2019 (*Theory and Practice* 44), Pellegrin 2022 (*ZGMTH*), the Collier/June Lee video, and PianoWithJonny / Open Studio neo-soul lesson pages directly.
- No artist interviews (Downbeat, JazzTimes, Keyboard Magazine) were found that describe specific chord substitutions by Glasper, Poyser, Cory Henry, Kiefer or BIGYUKI.
