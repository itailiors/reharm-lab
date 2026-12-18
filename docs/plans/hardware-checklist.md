# Hardware checklist (MVP P0 8): 10 minutes at the piano

What a machine already checked (branch `claude/p0-hardware-prep`):
- **iReal:** 1,967 public charts (Jazz 1460, Pop 400, Blues 50, Country) import, and the engine runs on every one at L0 and L4.
  Fixed: titles with a bare `'` (Ain't, D'Rivera), standalone alternate chords `(Ao)` read as played chords, and a
  repeat walk that hung (a `{` closed by `]`, N3 endings). Tests: `packages/theory-core/test/ireal.test.ts`.
- **No Web MIDI / blocked MIDI:** every 🎹 button now says "No MIDI in this browser" or "MIDI blocked by the browser"
  (the Coach, Changes and Voicings used to keep saying "Connect MIDI"). Tests: `e2e/midi.spec.ts`.
- **Harmony Catcher:** with a fake keyboard, a tritone sub played with the hands up to 150 ms apart, under the pedal,
  with velocity-0 note-offs, is caught (it was missed from about 45 ms apart). Tests: `catcherSession.test.ts`, `e2e/midi.spec.ts`.

Use the dev app in **Study** or **Practice** (Practice never saves), or the demo build. Not the Coach on the dev app: it saves runs.

| # | Do this | Pass looks like |
|---|---|---|
| 1 | Chrome, keyboard plugged in, Study, click 🎹 Connect MIDI. Hold a C7 shell. | The pill shows your keyboard's name and the held notes (C3 E4 B♭4); "Hear it in the app" sounds them. |
| 2 | Hold the sustain pedal, play and release a chord, then lift the pedal. | It rings until the pedal lifts; the pill's held notes clear when your fingers leave the keys, not the pedal. |
| 3 | Practice on I Got Rhythm, dial at L0, 🕵️ Catcher on, Play at about 120. In bar 2, beats 3–4, play B9 (B2 B3, then D♯4 F♯4 A4 C♯5) instead of F7. | "🕵️ Caught: Tritone sub · bar 2, in B♭" a beat or two later. |
| 4 | Same spot, roll the B9 slowly from the bottom (like a harp, about a quarter-second). | Still caught. If not, tell me the roll speed; the merge window is 150 ms. |
| 5 | Same spot, play plain F7 as written. | Nothing is caught. |
| 6 | Comp freely for a chorus at L2 (the band plays the reharm). | No catch for moves the band is already playing; no stuck notes in the pill afterwards. |
| 7 | iReal Pro on your phone or Mac: Share a tune with a coda and N1/N2 endings (e.g. a standard from your own library) → Copy link. Paste it into Bring a tune → iReal link. | It imports; bar count matches the written-out form (repeats played out, endings in order); a "segno/coda … written order only" note shows. |
| 8 | Export a whole playlist (Share → Playlist → Copy link, or the HTML export) and paste it. | Every tune lists, with the playlist's name; titles with apostrophes look right. |
| 9 | Pick one imported tune in 3/4 and one with slash chords; open each in Study and press Play. | Waltz feel in 3/4; the bass plays the slash note. |
| 10 | Firefox (desktop), same page, click 🎹 Connect MIDI. | Either Firefox asks for MIDI permission (allow it: step 1 works), or the pill says "MIDI blocked by the browser" and its tooltip says how to allow it. Never a silent "Connect MIDI". |
| 11 | In Firefox, press M and play A S D F. | "⌨ Keys on" and you hear notes. |
| 12 | Safari on iPhone: open the app. | No dead MIDI button; Practice says "play along on your own piano"; the on-screen keys play. |

Report back: the step number and what you saw, for anything that didn't pass.
