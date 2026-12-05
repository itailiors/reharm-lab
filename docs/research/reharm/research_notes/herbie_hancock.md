# Herbie Hancock reharmonization techniques for a rule-based trainer

**Method and limits (read first).** This research used web search only. Fetching full pages failed because `music.arts.uci.edu` (which hosts the PDFs of Keith Waters' JMT article and his *Postbop* Hancock chapter) and `www.masterclass.com` are outside this session's allowed network domains. As a result:
- Every claim below comes from search-result snippets of the cited pages. The full texts were not read.
- No page numbers, bar numbers or timestamps are reported unless a snippet showed them. The ones that appear are: Levine's *Jazz Piano Book* chapter 4 starting at p. 23 (seen in the table-of-contents sample), Dolphin Dance "bar 35" (from a forum post), "mm. 17–20" (from the Stover review snippet), and the 11:26 MasterClass lesson length.
- To verify chord-by-chord detail, allow `music.arts.uci.edu` and `mtosmt.org`, then read Waters, JMT 49/2 (2005), pp. 333–57, and the Stover review's Example 1.

Interval spellings in the **Inferences** sections are my translation of the documented chords into the engine's relative format. They are not quotations.

---

## Technique 1: V7 (or ii–V) → sustained V7sus4, often never resolving ("Maiden Voyage" sus sound)

### Takeaway
"Maiden Voyage" is built entirely on dominant-based sus4 chords that never resolve. Hancock himself described the chord as "a 7th chord with the 11th on the bottom." This is the best-documented Hancock harmonic fingerprint. A typical rule set treats sus4 only as a passing color before V7, not as a full replacement for the ii–V.

### Cited Findings
- Hancock described the structural chord of "Maiden Voyage" (1965) as "a 7th chord with the 11th on the bottom—a 7th chord with a suspended 4th." The Real Book spells the changes as minor-7th chords with the bass a fifth below the root (for example Am7/D). Gioia calls them "four suspended chords," and Coker says "only sus. 4 chords." The form is 32-bar AABA with two chords per section. — [Wikipedia: Maiden Voyage (composition)](https://en.wikipedia.org/wiki/Maiden_Voyage_(composition))
- Hancock's official site says the sus chords in "Maiden Voyage" are based on the dominant seventh. — [herbiehancock.com: Maiden Voyage](https://www.herbiehancock.com/music/discography/album/maiden-voyage/)
- One lesson notes that D7sus can be written as "A minor (the ii chord) over D (the root of the V7 chord)," which means the ii–V is collapsed into a single slash chord. — [Jazzadvice: Maiden Voyage](https://www.jazzadvice.com/jazz-standards/maiden-voyage/) (search snippet; the exact Jazzadvice page was not confirmed)
- Jazzadvice calls "Maiden Voyage" "probably the most recognizable sus-chord example." — [Jazzadvice: sus chords](https://www.jazzadvice.com/mastering-sus-chords-adding-options-to-your-arsenal/)
- Mark Levine, *The Jazz Piano Book*, has "Chapter Four: Sus and Phrygian Chords," starting on p. 23 (TOC sample). Per the search summary of the sample, Levine calls the idea that the 4th replaces the 3rd a "myth": pianists often keep the 3rd voiced above the 4th. He also says a tune like "Maiden Voyage" leaves room for more dissonance because each sus chord lasts four bars. — [Levine, Jazz Piano Book sample PDF](https://www.jazzbooks.com/mm5/samples/D-JP.pdf)
- A forum reader says Levine treats Gsus as equivalent to F/G. This is a reader's paraphrase and is unverified. — [Pianostreet forum](https://www.pianostreet.com/smf/index.php?topic=22660.0)
- The "resolutions never come" framing comes from a critic, not from a Hancock quote. — [100 Greatest Jazz Albums blog](https://100greatestjazzalbums.blogspot.com/2006/07/maiden-voyage-empyrean-isles-herbie.html?m=1)

### Inferences
- **Trigger A:** a ii7–V7 pair, 2+2 beats or 1+1 bars, where V7 resolves down a 5th.
- **Trigger B:** a static V7 lasting at least 1 bar.
- **Replacement (A):** `ii7 V7` (whole span) → `V7sus4`, written equivalently as `v-7/V` or `IVmaj7/V`/`bVII/V`, for the full span length (for example 4 beats). The target I can stay, or at L3 be replaced by `I7sus4` to keep the sound unresolved.
- **Replacement (B):** `V7` → `V7sus4` for the full span. An optional L2 variant splits it: the first half `V7sus4`, the second half `V7`.
- **Melody constraints, relative to V:**
  - Natural 3 of V (the leading tone, 7 of the target I) is tolerated only if the engine allows "3 above 4" (Levine). Otherwise it blocks the rule at L1–L2.
  - b9 of V (b6 of target I) → emit `V7sus4(b9)` (Levine's "Phrygian" chord) instead of plain sus. This is L3.
  - #9 or #11 of V → block.
- **Difficulty:** L2 for the single-dominant swap; L3 for the non-resolving version that replaces the target too.
- **Frequency:** very high in Hancock's modal compositions and post-1965 playing. It is the most commonly cited Hancock harmonic device.

### Gaps
- No source seen gives bar/time locations of Hancock replacing a ii–V *in a standard* with sus. Waters' JMT article likely does but could not be read.
- The bridge chords conflict: guitar charts give D#7sus4 → C#7sus4 ([Guitar Composer's Toolbox](https://www.guitarcomposerstoolbox.com/jazz-standards/maiden-voyage-in-d/)), while Jazzadvice gives Eb7sus → F#7sus (C#-13). Both describe the same sound, and C#m11 equals F#7sus, but the spellings differ.

---

## Technique 2: Non-functional constant-structure chain (same chord quality, non-fifth root motion), including chromatic planing

### Takeaway
Hancock moves one chord quality (sus4, maj7, m11) by non-fifth intervals, such as a minor 3rd up or a half step. This replaces functional motion. The "Maiden Voyage" A section (D7sus → F7sus, up a minor 3rd) is the canonical example. Wikipedia credits Bill Evans and Hancock with popularizing "constant structure."

### Cited Findings
- A constant structure is "a chord progression consisting of three or more chords of the same type or quality." It was "popularized by pianists Bill Evans and Herbie Hancock," and mixing functional and nonfunctional chords "provides cohesiveness while producing a free and shifting tonal center." — [Wikipedia: Constant structure](https://en.wikipedia.org/wiki/Constant_structure)
- In his improvisations Hancock is noted for "dissonant chromatic planing," polymeter and accent shift. — [Wikipedia: Herbie Hancock](https://en.wikipedia.org/wiki/Herbie_Hancock)
- Hancock cited Clare Fischer's Hi-Lo's arrangements as a major influence on his harmony, along with Bill Evans, Ravel and Gil Evans. — [Sheet Music Library: Herbie Hancock profile](https://sheetmusiclibrary.website/prominent-artists/herbie-hancock/) (secondary source)
- In Fischer's harmony, which shaped Hancock's, chromatically planing constant structures sit inside chromatically moving outer voices. — [Academia: Aspects of Context and Harmony in the Music of Clare Fischer](https://www.academia.edu/39608085/ASPECTS_OF_CONTEXT_AND_HARMONY_IN_THE_MUSIC_OF_CLARE_FISCHER)
- Maiden Voyage sus chords run D7sus, F7sus, Eb7sus, F#7sus (C#-13). — [Jazzadvice](https://www.jazzadvice.com/mastering-sus-chords-adding-options-to-your-arsenal/)
- Waters' JMT article asks how Hancock merges functional and modal/nonfunctional harmony in his 1960s compositions. — [Carleton jazz theory bibliography: Waters, JMT 49/2, pp. 333–57](https://jazztheory.ssac.carleton.ca/view.php?id=641)

### Inferences
- **Trigger:** a static chord (any quality) lasting at least 8 beats, or a ii–V–I spanning at least 2 bars, in a modal or ballad context.
- **Replacement (static span):** split into two equal halves of the same quality. The first half is the original root. The second half is the root up a minor 3rd, for example `I7sus4 (4 bars) | bIII7sus4 (4 bars)` (Maiden Voyage A-section model).
- **Replacement (approach):** reach the target from a half step above or below with the *target's own quality*, for example `Imaj7` preceded by `bIImaj7` or `VIImaj7` for 2 beats. This differs from the excluded chromatic ii–V approach because there is no ii–V, only parallel same-quality motion.
- **Melody constraints:** the melody note must be a chord tone or tension of *each* planed chord. For a half-step plane, a melody note held through the move becomes a different degree. For example, the root of `Imaj7` is the maj7 of `bIImaj7`, which is OK, but the 3 of `I` is the 4 of `bIImaj7`, which clashes and should block.
- **Difficulty:** L3 for the minor-3rd sus chain; L4 for dissonant chromatic planing against the melody.
- **Frequency:** common in Hancock's 1960s originals. Planing in standards is noted as a trait of his improvising, but no source seen gives a specific bar.

### Gaps
- There is no checkable transcription locating a Hancock chromatic-planing passage in a standard. The Berklee "Reharmonization with Constant Structure Chords" article ([Berklee Today, 2001](https://www.berklee.edu/berklee-today/summer-2001/Reharmonization)) came up in results, but its Hancock content was not seen.
- An Academia.edu paper titled "Chromatic Harmony in the Music of Herbie Hancock and Clare Fischer" exists ([link](https://www.academia.edu/39295130/Chromatic_Harmony_in_the_Music_of_Herbie_Hancock_and_Clare_Fischer)). Its author and venue could not be confirmed, and its full text was not read.

---

## Technique 3: Pedal-point turnaround (bass held, upper chords change: slash chords over I)

### Takeaway
In "Dolphin Dance" the last bars of the form sit over a held Eb bass while the upper harmony moves. A leadsheet gives the changes as DbMaj7/Eb | Bb13(b9)/Eb | C7(#9)/Eb | G7(#5#9). Waters and Stover both name chords moving over stable bass pitches as a Hancock device.

### Cited Findings
- Waters (*Postbop Jazz in the 1960s*, Hancock chapter) discusses harmonies that move chords above stable bass pitches, citing "Dolphin Dance" and "Little One." He describes "Dolphin Dance" as using axis progressions, often with a slash-chord vocabulary, and says several devices at the end of the form add tonal and formal ambiguity. — [Waters, Postbop Jazz in the 1960s, ch. 3 (Hancock)](https://music.arts.uci.edu/abauer/4.3/readings/Herbie_Hancock-chapter-3) (search snippet only; fetch blocked)
- Stover's MTO review of Waters' Miles Davis Quintet book shows "Dolphin Dance" mm. 17–20 as "a typical kind of pedal point—shifting triadic harmonies over a steady bass," and asks whether it is modal. — [Stover, MTO 18.1](https://mtosmt.org/issues/mto.12.18.1/mto.12.18.1.stover.html) (snippet surfaced via an alternate URL of the same review: [mto.12.18.1.stover.php](https://mtosmt.org/issues/mto.12.18.1/mto.12.18.1.stover.php))
- A leadsheet version of the final bars of "Dolphin Dance" is `DbMaj7/Eb | Bb13(b9)/Eb | C7(#9)/Eb | G7(#5 #9)`. A forum poster adds that "starting in bar 35, the bass goes to an Eb pedal all the way until the last bar of the form." — [TalkBass: Harmonic analysis of Dolphin Dance](https://www.talkbass.com/threads/harmonic-analysis-of-dolphin-dance.1567682/page-2) (forum, not authoritative)
- On the original recording, Hancock plays Eb13sus – Bb13b9 – Eb13b9 – G13b9 while Ron Carter holds an Eb pedal. — [Tom Lippincott: Dolphin Dance](https://tomlippincott.com/dolphin-dance) (as summarized in search results)
- "Dolphin Dance" uses slash-chord notation to keep the bass the same while the harmony changes on top. — [Learn Jazz Standards: Slash chords](https://www.learnjazzstandards.com/blog/slash-chords/)

### Inferences
- **Trigger:** the final 4 bars of a form or phrase that ends on I, especially a turnaround `I–VI–ii–V` or `iii–VI–ii–V`. Equivalently, any span of at least 4 bars leading back to I.
- **Replacement (4 bars, 1 bar each, bass held on 1 of the key), leadsheet version:** `bVIImaj7/I | V7(b9)/I | VI7(#9)/I | III7(#5#9)` (bass released on the last bar). The last bar comes from the transcribed tune and resolves into the top of the form. An engine may prefer ending with `V7alt` for general use, which would be an adaptation.
- **Recording version:** `I13sus4 | V13(b9)/I | I13(b9) | III13(b9)`.
- **Simpler L2 version:** keep the original turnaround chord symbols but put every chord over the tonic bass, giving `X/I`.
- **Melody constraints:** check each upper chord separately, because the bass does not save a clash.
  - Over `bVIImaj7/I`, a melody on 3 of I sits a half step below the chord's 3rd (4 of I) → block.
  - Over `V7(b9)/I`, melody 1 is OK (4 of V); melody 3 of I is OK (13 of V).
  - Over `VI7(#9)/I`, melody 5 of I clashes with the #5/b13 region → check. Melody 1 = b3/#9 of VI → OK by design.
- **Difficulty:** L3 for the pedal plus slash chords; L2 for the simpler "same chords over a tonic pedal."
- **Frequency:** a frequent Hancock compositional device (Dolphin Dance, Little One per Waters). Its frequency in his comping on standards is not documented in sources seen.

### Gaps
- Waters' exact examples, bar numbers and his reading of "Little One" were not readable because the fetch was blocked.
- The leadsheet and recording versions differ, which is a known dispute: "jazz musicians have argued for decades over what are the correct chords" ([Sheets.media analysis](https://www.sheets.media/articles/dolphin-dance-analysis), per snippet).

---

## Technique 4: Major-7 tonic → major triad a whole step up over the root (`II/I`, Lydian slash chord)

### Takeaway
"Dolphin Dance" contains an A/G (that is, `II/I`) chord read as Lydian. This is an upper-structure slash chord that changes the chord symbol. Evidence that Hancock used it as a *substitution* for a written maj7 is indirect, so this is **partially verified**.

### Cited Findings
- A guitar-forum analysis of the "Dolphin Dance" bridge says the A/G chord could be read as Lydian dominant or plain Lydian: "there's really no telling whether it should be Lydian dom or Lydian." — [jazzguitar.be forum: Practical Standards, Dolphin Dance (Aug 2011)](https://www.jazzguitar.be/forum/jazzguitar-lessons/16356-august-2011-dolphin-dance.html) (forum, per search summary)
- Waters names a "slash-chord vocabulary" as central to "Dolphin Dance." — [Waters, Postbop ch. 3](https://music.arts.uci.edu/abauer/4.3/readings/Herbie_Hancock-chapter-3) (snippet)

### Inferences
- **Trigger:** `Imaj7` (or any non-tonic maj7) lasting at least 2 beats where the melody avoids the natural 4.
- **Replacement:** `Imaj7` → `II/I` (major triad on scale degree 2 over the root, equal to Imaj9#11 without the 3rd) for the full span.
- **L3 variant:** for a dominant, `I7` → `II/bVII`-style is a different rule; keep this one to maj7 only.
- **Melody constraints:** natural 4 breaks the rule. Melody 2, #4 or 6 is ideal because those are the triad tones. Melody 1, 3, 5 or 7 is acceptable. If the engine allows the Lydian-dominant reading, melody 7 (natural) must block that variant.
- **Difficulty:** L3.
- **Frequency:** common in post-1960s jazz piano generally. Its specific frequency in Hancock's playing is not documented.

### Gaps
- No authoritative transcription shows Hancock substituting `II/I` for a written maj7 in a standard. The evidence is compositional (Dolphin Dance) and from forum analysis.

---

## Technique 5: Deceptive / third-related resolution of ii–V (target tonic replaced)

### Takeaway
In "Dolphin Dance" several ii–Vs do not resolve to their expected tonic. Documented examples are V→vi motion in Eb and a section where Gmaj→D-7 stands in for Ebmaj→Bb-7, a tonic a major third away. Waters calls these "axis progressions." Because the substitute moves by major third, it overlaps partly with the excluded Coltrane changes (Waters ties Dolphin Dance to the "Giant Steps" ic4 model). The engine should keep only the single-target version.

### Cited Findings
- In a "Dolphin Dance" analysis exercise (Theory of Twentieth-Century Music course), "a number of II-V progressions do not immediately resolve to the expected tonic sonority." One passage is labeled V–vi deceptive motion in Eb. — [Docsity: Analysis Hancock Dolphin Dance](https://www.docsity.com/en/docs/analysis-hancock-dolphin-dance-theory-of-twentieth-century-music-musc-216/6850506/) (student/course document)
- The G-pedal section is described as a deceptive version of the opening Eb material: Gmaj → D- replaces Ebmaj → Bb-. — [jazzguitar.be forum](https://www.jazzguitar.be/forum/jazzguitar-lessons/16356-august-2011-dolphin-dance.html) (informal)
- Waters, "Giant Steps and the ic4 Legacy": "Dolphin Dance" (and "Pinocchio") follow the major-third model "more covertly and less perceptibly." — [Waters, Giant Steps and the ic4 Legacy (Integral 24)](https://theory.esm.rochester.edu/integral/wp-content/uploads/2019/06/INTEGRAL_24_waters.pdf)
- A research paper argues that an apparent single-measure chord in "Dolphin Dance" is "the result of two substitutions." — [ResearchGate: Analysis of the Chord Progression of Herbie Hancock's "Dolphin Dance"](https://www.researchgate.net/publication/383100417_Analysis_of_the_Chord_Progression_of_Herbie_Hancock's_Dolphin_Dance)
- The key centre is disputed: one source says there is "no definite key center" with Ebmaj7 as the first chord, while another frames the piece in G minor. — [jazzanalytics.org](https://www.jazzanalytics.org/posts/dolphin-dance-g-minor/) (conflicting framing)

### Inferences
- **Trigger:** `ii7 V7 Imaj7`, where the I lasts at least 1 bar and is not the final chord of the tune.
- **Replacement A (L2):** target `Imaj7` → `vi-7` for the same span. The ii–V stays.
- **Replacement B (L3, "third axis"):** target `Imaj7` → `IIImaj7` (a major-third-up tonic) for the same span, optionally followed by its own `vii-7`, mirroring Gmaj→D- in place of Ebmaj→Bb-.
- **Melody constraints:**
  - A: melody 1, 3 or 5 of I all fit `vi-7` (as b3, 5 and 7). Melody 7 of I = 9 of vi is OK. Melody 4 of I = b13 of vi → block.
  - B: melody 3 of I = root of IIImaj7 is OK. Melody 7 of I = 5 of III is OK. Melody 1 of I = #5 of III → block. Melody 5 of I = #9 of III → block.
- **Difficulty:** A is L2; B is L3/L4.
- **Frequency:** A deceptive V–vi is common across jazz. The third-relation tonic swap is characteristic of Hancock's compositions but rarer in his reharmonization of standards, where I found no documentation.

### Gaps
- No Waters page or example numbers were seen for these passages.

---

## Technique 6: Horizontal, voice-led chords that can be named several ways ("Speak Like a Child" polychords)

### Takeaway
On *Speak Like a Child* (1968), Hancock described choosing harmony from horizontal lines, accepting vertical clashes. This yields chords that "could be labeled by any one of four designations." This is a real Hancock practice, but at chord-symbol level it is **unverified**: no source seen gives a rule-izable substitution.

### Cited Findings
- In an interview quoted by Nat Hentoff, Hancock said some passages could be labeled by any one of four designations, "but no one designation would really include everything involved." He also said he sometimes gives up the vertical for the horizontal so that melodic lines work even when they create harmonic clashes. — [Wikipedia: Speak Like a Child (album)](https://en.wikipedia.org/wiki/Speak_Like_a_Child_(album)) (per search summary; the attribution to this page was not confirmed)
- The official site describes the album's solo piano piece as "harmonically complex, and filled with dense, polychordal voicings." — [herbiehancock.com: Speak Like a Child](https://www.herbiehancock.com/album/speak-like-a-child/)
- A forum reads the opening Db7(#9) as an inversion of E13b9. — [Ultimate Guitar forum](https://www.ultimate-guitar.com/forum/showthread.php?t=1673227) (forum, low reliability)

### Inferences
- The closest engine-compatible rule is: **`V7` → `bII7(#9)` voiced so that it is also V13b9.** This is effectively a tritone-related or dual-name chord, and it overlaps the excluded tritone substitution.
- Otherwise this is an L4 "line-driven" generator (move inner voices chromatically, then name the result), not a span-replacement rule. I recommend **not** implementing it as a rule, or only as an L4 "dual-name / polychord display" feature.

### Gaps
- No chord-by-chord, bar-numbered analysis of "Speak Like a Child" was found. The Hancock–Fischer chromatic-harmony paper on Academia.edu may contain one, but it was not read.

---

## Context items: anecdotes and lessons (not rule-ready, or unverified)

### Takeaway
The "butter notes" story and the MasterClass reharmonization lessons are real, checkable Hancock sources. However, the anecdote concerns voicing (omitting chord tones) with disputed wording, and the MasterClass content could not be read (subscription site, and the domain was blocked here).

### Cited Findings
- **Butter notes:** Hancock recounts Miles telling him "don't play the butter notes." He took this to mean the obvious notes (3rds and 7ths) and left them out. In his memoir *Possibilities* he wonders whether Miles actually said "bottom notes." One account says decades later he learned it was "bottom notes," the roots he had already been omitting. — [Jazzfuel](https://jazzfuel.com/dont-play-the-butter-notes-herbie/); [Merriam Music](https://www.merriammusic.com/artists-in-the-spotlight/herbie-hancock/) (places it at Lennie's on the Turnpike, Peabody); [Berklee: President Brown interviews Herbie Hancock](https://college.berklee.edu/node/2288581); [McLamore Substack on 2017 Harvard lectures](https://richardvmclamore.substack.com/p/running-down-the-voodoo). These are mostly secondary sources, and they disagree on wording and venue.
- **MasterClass, *Herbie Hancock Teaches Jazz*:** the chapter "Case Study: Reharmonizing 'Round Midnight'" is listed at 11:26. The chapter "Expanding Your Harmonic Horizons" lists "Practicing Reharmonization" and a "Dolphin Dance" case study. Other related chapters are "Chord Voicings," "Ravel's Creative Harmonies," "Recomposing, Rearranging and Reinventing," and "Listen and Learn: Maiden Voyage." — [MasterClass: Reharmonizing 'Round Midnight](https://www.masterclass.com/classes/herbie-hancock-teaches-jazz/chapters/case-study-reharmonizing-round-midnight); [MasterClass: Expanding Harmonic Horizons](https://www.masterclass.com/classes/herbie-hancock-teaches-jazz/chapters/expanding-harmonic-horizons); [TheTVDB episode listing](https://thetvdb.com/series/herbie-hancock-teaches-jazz/episodes/6693024)
- **1964 Miles Davis Quintet standards:** Hancock's intro to "My Funny Valentine" (*My Funny Valentine*, live 12 Feb 1964) is analyzed in a PianoGroove tutorial, but its chord content was not visible ([PianoGroove](https://www.pianogroove.com/?p=304)). Hancock's "Autumn Leaves" (*Miles in Europe*, 1963) is the subject of a Jazz Piano School lesson ([Jazz Piano School LOTW #214](https://jazzpianoschool.com/a-young-herbie-hancock-destroys-autumn-leaves-lotw-214/)). Live "Stella by Starlight" and "Autumn Leaves" from Paris, Oct 1964, are on Bootleg Series Vol. 8 ([Jazzviews](https://jazzviews.net/miles-davis-quintet-miles-in-france-1963-1964-the-bootleg-series-vol-8/)). None of these sources, as seen, gives reharmonized chord symbols.

### Inferences
- The "butter notes" story concerns *voicing*, which the brief puts out of scope. At most it supports a display variant where `V7` is shown as `V9sus4` or a rootless/3rd-less quartal sound, which collapses into Technique 1. Do not present the anecdote as evidence for any specific substitution.
- MasterClass content is checkable by a subscriber. Its 'Round Midnight case study is the most direct primary source on Hancock's reharmonization *method* and should be viewed before finalizing the rules.

### Gaps
- **Minor-family substitution for dominants (m6/9 or mMaj7 for V7) in Hancock:** no source found. Mark it **unverified**.
- **Chord symbols in the 1964 "My Funny Valentine" intro and in "Stella":** not found. A transcription is needed, and none was located with checkable bars or timestamps.
- **Specific Hancock examples in Levine's *Jazz Piano Book* / *Jazz Theory Book*:** not confirmed beyond the sus/Phrygian chapter heading and the "Maiden Voyage" mention.
- **"Riot" and "Little One" chord content:** Waters discusses "Little One," but its details were not visible. Nothing was found for "Riot."
- **Full texts:** Waters JMT 49/2 and the *Postbop* chapter (`music.arts.uci.edu` blocked) and the MasterClass pages (`masterclass.com` blocked) were not read. Allowing those hosts would allow verification of bar numbers.
