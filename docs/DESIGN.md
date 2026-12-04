# The Hidden Line — Design Spec (Reharm Lab)

> **Visual grounding note:** No separate static screenshots were provided. Visual look is grounded in `docs/media/demo.gif`, `docs/STATE_OF_THE_UNION.md` §3, `apps/web/src/index.css`, and `apps/web/src/design/{tokens.ts,themes.ts,rough.tsx,VerdictMark.tsx}`; layout dimensions and coordinates are derived directly from `apps/web/src/App.tsx`, `LeadSheet.tsx`, `LevelDial.tsx`, `MoveCard.tsx`, and `PenKeyboard.tsx`.

## 1. Feature & Mount (`?line=1`, 4 marked lines)

**The Hidden Line** threads one inner voice (guide-tone 3rd→7th, ii–V chains, or chromatic tenor line at L3/L4) across the current reharm's chord symbols as a hand-inked line. It plays the reharm with that voice brought forward, then drops the voice (**"Now you play it"**) so the player fills the gap via MIDI, on-screen keys, or QWERTY (`noteBus`). Turning the reharm dial redraws the line live: held notes become curved ties; chromatic steps get a small pen tick.

**Additive mount in Study (marked lines only: 2 in `apps/web/src/App.tsx`, 2 in `apps/web/src/useShareableLink.ts`, App's link hook since the 2026-12-05 App split; `lineFlag.test.ts` pins them):**
1. App imports the tiny gate wrapper:
   `import { HiddenLineSlot } from "./components/line/HiddenLineSlot"; // [hidden-line]`
2. Keep the flag in the address: `useShareableLink.ts` imports the address helper the slot re-exports,
   `import { withLineFlag } from "./components/line/HiddenLineSlot"; // [hidden-line]`, and its debounced rewrite becomes
   `const next = withLineFlag(writeDeepLink(linkState)); // [hidden-line]`
   (`withLineFlag` in `components/line/lineFlag.ts`: off returns the address unchanged; on keeps exactly one `line=1`). The share-link builder (`shareLink`, same file) and `deepLink.ts` are unchanged, so a shared link does not carry the flag.
3. Mount the slot inside Study's Lead Sheet `SketchBox`, directly under the `TransportBar` wrapper and before `#lead-sheet-bars`, so the chip sits in its own row under the transport and is hard to miss:
   `{/* [hidden-line] */}<HiddenLineSlot tune={tune} original={original} chords={shownChords} moves={pathway} level={level} view={view} perSystem={barsPerLine} lastBar={sheetLastBar} playhead={playback.position} playing={playback.status === "playing"} narrow={narrow} touchFirst={touchFirst} />`

Shown, the line still finds the bars itself: the overlay is portalled into `#lead-sheet-bars` (the lead sheet's own coordinates), and the 4-bar phrase ribbons go to a box inserted right after `#lead-sheet-bars`, so they stay under the sheet. The heading, chip, explanation, voice pills and play-it controls stay in the slot, between the transport row and the bars, closed by a rule.

**Implementation pitfall:** App's link hook (`useShareableLink.ts`) rewrites `location.search` via `writeDeepLink()` after 300 ms, which strips unknown params; `withLineFlag()` (marked line 2) puts `line=1` back so a reload keeps the feature. `HiddenLineSlot` still latches `new URLSearchParams(window.location.search).get("line") === "1"` once at module load, returns `null` when off (zero DOM, zero `noteBus` listeners, lazy-loaded chunk never fetched), and keeps the feature active after `replaceState`. Zero edits to `LeadSheet.tsx`.

---

## 2. Layout Sketch & Placement Decision

### Decision: **Line over the lead sheet** (NOT a strip under the move cards)

| Placement | Verdict | Why |
|---|---|---|
| **Over the lead sheet** (left column, `minmax(0,1fr)`) | **Chosen** | The inner voice belongs directly across the chord symbols in time with the playhead, washes, and `TransportBar`. Desktop gives ~820–960 px width (4 bars/system); phones already fold to 2 bars/system. |
| **Strip under the move cards** (right column, `420px`) | **Rejected** | At L3/L4 (4–12 `MoveCard`s), the strip falls 1,500–3,000 px below the fold, visually severed from the chords and playhead, and cramps 12 bars into 420 px. |

`HiddenLineSlot` renders two coordinated pieces inside the Lead Sheet `SketchBox`:
1. A transparent, `pointer-events-none` SVG overlay anchored over `#lead-sheet-bars` using `LeadSheet.tsx`'s exact viewBox math (`PAGE_W = { 4: 1000, 2: 600 }`, `SYS_H = 172`, `TOP = 20`, `beatX(bar, beat)`), threading the inner voice through the chord-symbol gutter (`y0 + 64..82`, right beneath `ChordText` at `y0 + 62`, clear of the treble staff at `y0 + 84`).
2. A compact control & feedback bar directly beneath `#lead-sheet-bars` (plus a collapsible `PenKeyboard` when "Now you play it" is active).

### Desktop Layout (`lg:grid-cols-[minmax(0,1fr)_420px]`)

```text
+-------------------------------------------------------------------+  +---------------------------+
| LEAD SHEET  (SketchBox, left column ~860px)                       |  | REHARM & TRICKS  (420px)  |
| [▶ Play] ● ●●●●  ♩=168 [===o===]  [Vol]  [▾ Band]  [🎹 MIDI] [⌨] |  | ~~~~~~~~~~~~~~~~~~~~~~~~~ |
|                                                                   |  | 3 moves · up to 1 / 4 bar |
|   Bar 9           Bar 10           Bar 11            Bar 12       |  | +-----------------------+ |
|   Gm7             G♭9              F6      D7        Gm7    C7    |  | | TRITONE SUB (Bar 10)  | |
|   F ●---/---● F♭(=E)----● D   ● C---● B♭ ~~tie~~ ● B♭  (ink line) |  | | C7 → G♭9 → F6         | |
|     `- - - - - - - - - - - - - - - - - - - - - - - -' (L0 ghost)  |  | | [▶ Before] [▶ After]  | |
|   𝄞 ==========================================================   |  | +-----------------------+ |
|                                                                   |  | +-----------------------+ |
| ~~ SketchRule ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ |  | | SECONDARY ii–V ...    | |
| THE HIDDEN LINE   (● 3rd→7th) (○ 7th→3rd) (○ Tenor)               |  | +-----------------------+ |
| [▶ Hear the line]  [🎹 Now you play it]        [ CLEAN ] (sage)   |  |                           |
| "One note glides through the changes: holds across B♭, drops ½."  |  |                           |
| Why this line ▸  (expands expert layer: guide roles + chips)      |  |                           |
| [ When "Play it" is on: slim PenKeyboard + red-pen note readout ] |  |                           |
+-------------------------------------------------------------------+  +---------------------------+
```

---

## 3. Reharm Dial Levels (L0–L4) & What the Line Looks Like

Using the real dial stops from `tokens.ts` (`LEVELS`) and `pathway.ts` (`DENSITY`), illustrated on **Co-op Blues** (F major):

| Level | Dial label & density | Musical line threaded | Visual ink behaviour |
|---|---|---|---|
| **L0** | **Original** · tune as written | Plain guide-tone skeleton (3rd↔7th across written changes, e.g. `Gm7` B♭ → `C7` B♭ → `F6` A). | Steady `--color-ink` thread, curved tie arcs on common tones (`B♭→B♭`), plain segments on steps. **No dashed ghost** (L0 *is* the baseline). |
| **L1** | **Inside** · up to 1 move / 8 bars | Coincides with L0 until the single inserted `ii–V` (bar 11 `Am7 → D7`: `A → G → F♯`). | Follows L0 cleanly, then branches above a short dashed `--color-ink-faint` L0 ghost only across the reharmed bar; 1 small pen tick on `G → F♯`. |
| **L2** | **Colour** · up to 1 move / 4 bars | Tritone subs (`D7 → A♭9` bar 8, `C7 → G♭9` bar 10) flip 3rd↔7th while keeping the same tritone (`F♭ = E`, `B♭` held). | Curved tie arc with faint enharmonic respell (`F♭=E`) in `--color-ink-soft`; small pen ticks on half-step drops (`G → G♭ → F`); L0 dashed ghost peeks beneath changed bars. |
| **L3** | **Bold** · up to 2 moves / 4 bars | Gospel turnaround (`B♭/C → G♭13(♯11)`) + tritone sub weave a multi-bar chromatic tenor line (`G → G♭ → F ~ F → E → D`). | Consecutive pen ticks stitch the chromatic descent together; held ties bridge barlines; divergence from the L0 dashed ghost is unmistakable at a glance. |
| **L4** | **Out** · every spot that works (12 moves) | Full chromatic tenor chains (`constantStructure`) or long common-tone pedals (`oneNoteOnTop`, e.g. E5 held across 4 walking chords). | Either a dense ticked chromatic staircase or chained tie arcs over moving chord symbols, anchored over the original dashed L0 ghost for instant now-vs-before contrast. |

Turning the dial redraws the overlay in place (`useRough` keyed on `[level, chords, voice]`) and fires `.dial-snap` on changed note nodes.

---

## 4. Existing Primitives to Reuse

- **`SketchBox`** (`design/rough.tsx`): frames the "Now you play it" keyboard/verdict card when open; zero CSS shadows.
- **`SketchRule`** (`design/rough.tsx`): separates `#lead-sheet-bars` from the Hidden Line bar, and separates the plain-idea sentence from the expandable expert layer.
- **`useRough` + `useSize` + `seedOf`** (`design/rough.tsx`, `design/tokens.ts`): seeded Rough.js strokes (using `RoughMemo` so unchanged bars never re-jitter) for the voice thread, dashed L0 ghost, tie arcs, chromatic pen ticks, red-pen error circles, and the `CLEAN` rubber stamp.
- **`VerdictMark` / `VerdictSwatch`** (`design/VerdictMark.tsx`, `verdictMarks.ts`): colour-blind-safe shape glyphs on played nodes (`●` chord/target tone, `◇` valid tension/alternate, `✕` wrong note, `△` outside) — meaning never relies on colour alone.
- **`tokens.ts`**: `ink`, `paper`, `wash`, `pen`, `sageInk`, `keys`, `tint()`, `LEVELS`, `seedOf`. **Zero raw hex values anywhere.**
- **SVG filters** (`SketchFilters` in `rough.tsx` + `index.css`): `--wobble-filter` (`#ink-wobble` in Ink, `#ink-brush` in Northgate, `none` in Panam) on headings and the `CLEAN` stamp; `--wash-filter` (`#watercolor`) + `.wash` (`mix-blend-mode: var(--wash-blend)`) on active/clean sage washes.
- **Audio, input & pedagogy:** `player` facade (`audio/player.ts`, Tone-free), `useNoteBus` (`midi/noteBus.ts`), `PenKeyboard` (`components/practice/PenKeyboard.tsx`), `GlossaryChip` (`components/learn/GlossaryChip.tsx`).

---

## 5. Two Style Options & Recommendation

### Option A — "Pencil-Margin Thread" *(Recommended)*
- Hand-inked line (`--color-ink`, `strokeWidth: 2.2`, `roughness: 1.1`) floats directly in the chord-symbol gutter (`y0 + 64..82`) over `#lead-sheet-bars`.
- Each chord gets a small filled ink dot (`r = 3.5`) and a Kalam note name with a `paper.light` paint-order halo (legible over any wash, no boxes).
- Compact 2-row control strip sits right below the lead sheet inside the same `SketchBox`.
- **Why it wins:** Zero duplicated chord symbols, zero vertical bloat on laptops/phones, looks exactly like a jazz teacher pencilling guide tones onto a real lead sheet.

### Option B — "Attached Voice Ribbon"
- A separate 76 px `SketchBox` strip docked between `TransportBar` and `LeadSheet`, repeating the current 4 bars' chord symbols above a dedicated pitch-contour band.
- **Trade-off:** Extra vertical clearance from crowded 4-chord bars, but duplicates chord names (two playheads to watch) and pushes the lead sheet down ~110 px.

**Recommendation:** Ship **Option A** as the primary rendering, automatically switching to a focused 4-bar phrase ribbon *only* if a bar holds ≥ 4 chords (crowded `size=16` symbols in `LeadSheet.tsx` line 530) where the gutter narrows.

---

## 6. Inking, Dropping the Voice, & Tyson/Cox Layering

1. **L0 Ghost (Before):** Drawn first in `ink.faint`, `strokeWidth: 1.3`, `strokeDasharray: [5, 4]`, `opacity: 0.65`, only on spans where the active reharm differs from L0.
2. **Active Thread (Now):** Drawn over the ghost in `ink.deep`, `strokeWidth: 2.2`.
   - **Held note (`semitones === 0`, via theory-core `collapseHolds`):** curved Rough.js tie arc (`rc.path` quadratic curve) instead of a straight segment; enharmonic pivots add tiny `= E` in `ink.soft`.
   - **Chromatic step (`|semitones| === 1`):** a 7 px angled ink nib tick across the segment midpoint.
3. **Pass 1 — Hear the line:** `player` plays the current reharm with the inner voice brought forward (prominent upper-tenor velocity/gain in `player` audition/playback path; Tone stays isolated). As the playhead hits each chord, a soft `wash.blue` watercolor blot pulses under that node.
4. **Pass 2 — Drop the voice ("Now you play it"):** The arrangement mutes that inner voice from the piano comping to open a sonic pocket. Visually, the solid `ink.deep` line dims to a dashed `ink.soft` trace (with an optional `Hide note names` pill for ear-only play) and a Kalam prompt inks in (`animate-ink-in`, 220 ms): *"Voice dropped — play the line on your keys."*
5. **Audience layering (Tyson/Cox — plain idea first, expert layer on tap, no bare percentages):**
   - **Plain line (always visible, Architects Daughter):** *"One note glides through the changes: hold B♭ across G♭9, then step down a half step to A."*
   - **Expert layer (`Why this line ▸`, under `SketchRule`):** Names guide-tone roles (`♭3 → 3rd → 3rd`), tritone-sub pitch swap (`E = F♭`), and chromatic tenor voice-leading, with clickable `GlossaryChip` terms (`guide tones`, `tritone sub`).

---

## 7. Red-Pen Marks for the Play-It Check

- **Input:** Strictly via `useNoteBus` (`midi`, `qwerty`, and `virtual` taps on `PenKeyboard` share one stream). Pitch-class match by default so 2-octave controllers and QWERTY work effortlessly.
- **Right note:** Node receives a soft `wash.sage` watercolor blot (`#watercolor`, `.wash`), a `sageInk` tick, and a `VerdictMark` solid dot (`●`).
- **Wrong note:** Red teacher's pen (`pen.red`) draws a rough `rc.ellipse` circle (`strokeWidth: 2.2`, `roughness: 1.7`) around that chord's node, stamps a red `✕` (`VerdictMark` `avoid`), writes the played note in Kalam red (`✕ G → F♭`), and marks the key on `PenKeyboard`.
- **Clean pass (`CLEAN` stamp):** When every step in the phrase/chorus lands clean, a `wash.sage` watercolor wash blooms behind the readout and a crooked `-rotate-12` double-bordered Rough.js **`CLEAN`** stamp (`pen.red` border/type, Kalam bold, `--wobble-filter`, matching `KeyMatrix.tsx` & `OriginalStamp.tsx`) lands via `animate-ink-in`.
- **No bare percentages:** Readouts state the musical outcome and next step (*"Clean — every guide tone landed on the change."* or *"Bar 10 slipped: you played G over G♭9. Hold E from Gm7 straight through."*), never `"75% accuracy"`.
- **Demo mode:** When `DEMO === true`, writes **nothing** to `/api`, IndexedDB, or `localStorage`. Any pre-filled preview note carries the red-pen dashed badge `Sample · saves nothing in demo`.

---

## 8. Phone Layout (`400px`)

Matches `device/media.ts` (`NARROW = "(max-width: 639.98px)"`), `App.tsx` (`perSystem={2}`, `leadSheetFold` bars 1–4), and `index.css` (`@media (pointer: coarse)` 44 px minimum tap targets on `rounded-full` buttons, `touch-action: manipulation`):

```text
+--------------------------------------+  <- 400px viewport
| CO-OP BLUES               REHARM LAB |
| [L0] [L1] (L2) [L3] [L4]  [3 moves↓] |  <- dial words hidden <sm
+--------------------------------------+
| LEAD SHEET                           |
| [▶ Play] ● ●●●●  ♩=168  [▾ Band&in] |
|                                      |
|  Bar 1              Bar 2            |  <- 2 bars/system (PAGE_W[2]=600)
|  F6                 Fm7      B♭7     |
|  A ●-------/--------● A♭ ~~tie~~ ●A♭ |  <- overlay matches perSystem={2}
|  𝄞 ================================ |
|  Bar 3              Bar 4            |  <- folded bars 1–4
|  F6                 Cm7      F7      |
|  A ●-------/--------● B♭ --/-- ● A   |
|  𝄞 ================================ |
| [Show all 12 bars ▾]                 |  <- 44px tap-lg
| ~~ SketchRule ~~~~~~~~~~~~~~~~~~~~~~ |
| THE HIDDEN LINE          [ CLEAN ]   |
| (● 3rd→7th)  (○ 7th→3rd)  (○ Tenor)  |  <- rounded-full, 44px on touch
| [▶ Hear line]     [🎹 Now play it]   |
| "Hold A♭ across B♭7, then step up."  |
| Why this line ▸                      |
| +----------------------------------+ |  <- only while "Play it" is on
| |  C3  D  E  F  G  A  B  C4  D  E  | |  <- PenKeyboard (short + slim,
| |  [   compact 1.5-oct keys     ]  | |     centred on phrase register)
| +----------------------------------+ |
+--------------------------------------+
```

On `touchFirst` devices, QWERTY prompts are omitted (`useTouchFirst()`), and tapping keys on `PenKeyboard` emits through `noteBus` (`source: "virtual"`).

---

## 9. Motion (Existing Numbers Only)

| Event | CSS / Keyframe (from `apps/web/src/index.css`) | Timing |
|---|---|---|
| Prompt, expert layer, red-pen circle, `CLEAN` stamp | `.animate-ink-in` (`opacity 0→1`, `translateY(4px) rotate(-1deg)→none`) | `220ms ease-out` |
| Reharm dial redrawing changed voice nodes | `.dial-snap` (`scale(1.18) rotate(-3deg)→none`) | `260ms cubic-bezier(0.2, 0.9, 0.3, 1.4)` |
| Active node on beat during playback | `.beat-blot` | `420ms cubic-bezier(0.2, 0.8, 0.3, 1)` |
| Reduced motion (`prefers-reduced-motion: reduce`) | `animation: none; transition: none` | **All motion off** (instant swaps) |

---

## 10. Themes: Ink & Northgate

All strokes, fills, and text read `tokens.ts` CSS vars (never raw hex), so `themes.test.ts` stays green and **Panam** inherits automatically:

| Element | Token | Ink & Parchment (default) | Northgate (dark) |
|---|---|---|---|
| Ground / card | `--color-paper` / `--color-paper-light` | `#f6e9c9` / `#fbf3df` | `#1c1916` / `#25211d` |
| Inner voice line, dots, ties, ticks | `--color-ink` (`ink.deep`) | `#1e2a78` | `#e2d5bb` |
| L0 dashed ghost, enharmonic hint | `--color-ink-faint` / `--color-ink-soft` | `#8a93c4` / `#3e4c9e` | `#948875` / `#bcab8e` |
| Wrong-note circle, `✕`, `CLEAN` stamp ink | `--color-pen` (`pen.red`) | `#c2311f` | `#e0604f` |
| Clean achieved wash | `--color-wash-sage` (`wash.sage`) + `--wash-blend` | `#7e9c6b` (`multiply`) | `#8e9a62` (`screen`) |
| Clean body text / right tick | `--color-sage-ink` (`sageInk`) | `#4a6a3a` | `#a5bd7c` |
| Wobble & wash filters | `--wobble-filter` / `--wash-filter` | `url(#ink-wobble)` / `url(#watercolor)` | `url(#ink-brush)` / `url(#watercolor)` |
| Play-it keys | `--color-key-white` / `--color-key-black` | `#fbf3df` / `#1e2a78` | `#e2d5bb` / `#1c1916` |

---

## 11. Rules Checklist

- **Colours:** Zero new tokens (`line = ink`, `wrong = pen`, `clean = sage wash`, readable clean text = `sageInk`).
- **Typography:** Kalam (`font-marker`) for note names, pills, headings, stamps; Architects Daughter (`font-hand`) for body copy; Noto Music (`font-music`) for `♭ ♯ ♮ ♩`. Never `system-ui`.
- **Icons & chrome:** No icon library (Unicode/emoji glyphs only: `▶ ■ ● ◇ ✕ △ ▾ ▸ ✓ 🎹 ⌨`); flat, no shadows; mostly `rounded-full` pills (solid `border-ink` on, dashed `border-ink-soft` off).
- **Architecture:** Input exclusively via `noteBus`; Tone isolated behind `player.ts`; demo mode writes nothing.
