---
paths:
  - "apps/web/**"
---

# Web app rules and gotchas

## Architecture (do not break these)
- **Demo mode:** the static `build:demo` makes **zero `/api` requests**. The one exception is a build with `VITE_READER_URL` set: a page picked with "📷 Chords from a photo or PDF" (Bring a tune, on the start card and in the setlist drawer) or Type the changes' "📷 Read them off a photo or PDF" is posted to that hosted reader, only when the player picks one, and the line saying it goes to an AI service shows beside the chip before the pick. Writes are no-ops, and **reads of practice history come from the seeded `demoHistory.json`**, which the UI always labels as a sample. Never present seeded data as real.
- **Audio:**
  - `player.ts` is Tone-free; `engine.ts` (lazy) owns Tone.js.
  - The band is scheduled with look-ahead. **Live notes use `Tone.immediate()`**, never `Tone.now()` (+100 ms).
  - UI sync goes only through `Tone.Draw` or `player.currentBeat()`.
  - The count-in is on the audio clock.
  - `audio/unlock.ts` is installed once in `main.tsx`; it must stay Tone-free (it only calls `player.resume()`).
- **Input: notes go through `noteBus`, controllers through `controlBus`.**
  - Sources: MIDI (`useMidi`), on-screen keys (`virtual`) and the computer keyboard (`qwerty`). Tools subscribe to the bus (`useChordStrikes`, the heatmap), never to a source directly.
  - **Every source must guarantee a note-off for every note-on:** MIDI releases per device on unplug, All Notes Off, or unmount; QWERTY releases everything on blur, a hidden tab, or switching off.
  - **The sustain pedal is sound-only.** `monitor.ts` honours CC64; grading and the heatmap read `noteBus` (keys only), so the Coach grades what your fingers hold. `midi/sustainPolicy.test.ts` enforces it.
  - Controller features subscribe to `controlBus`, never to MIDI. The pedal only *sets the level*; it must not clear picks or selection (`changeLevel` does that for clicks), and it must stay opt-in.
  - QWERTY sounds its own notes through the player. MIDI is sounded by `midi/monitor.ts` (a noteBus + controlBus listener): on by default and persisted in `reharm.midiMonitor`, sustain pedal (CC64) honoured. "🔊 Hear it in the app" / "🔇 Keyboard speakers only" shows next to the MIDI pill once a keyboard is connected. Clicking Connect MIDI warms up the audio engine, because MIDI messages aren't user gestures and can't unlock audio themselves.
- **Resilience:**
  - One `apiStatus` poller is the source of truth. Library errors carry an HTTP status.
  - Drawers and pages sit inside `PanelBoundary`. A view transition never blocks a mode switch.
  - Production console stays empty; debug logging is `import.meta.env.DEV` only. `audio/quietTone.ts` (main.tsx's first import) sets `TONE_SILENCE_LOGGING` outside dev.
  - "Sound is paused · tap to enable" (`AudioBlockedPill`, in the Toaster) shows only when sound was asked for and the context stayed asleep past a 700 ms grace (`audio/audioGate.ts`).

## Dev gotchas
- **Vite HMR:**
  - If one edit *uses* a symbol and a later edit *adds* it, the page can crash in between. `PanelBoundary` contains such crashes to one drawer; reload before deciding something is broken.
  - Every new copy of `player.ts` disposes the previous player through `globalThis.__reharmPlayer`. `import.meta.hot.dispose` doesn't work here.
  - An edited module is served as `/src/x.ts?t=…`, so a console `import('/src/x.ts')` gets a *different* instance from the app's. To reach the live module, take its URL from `performance.getEntriesByType('resource')`.
- **Hidden browser pane:**
  - `requestAnimationFrame` never fires, so `Tone.Draw` visuals and view transitions stall.
  - To test: override `window.requestAnimationFrame` with a 16 ms `setTimeout`, and call `Tone.getDraw().cancel(0)`.
  - The `setMode` view transition has a 400 ms fallback that commits anyway.
- **React StrictMode** runs effects twice in dev. Async effects need a `live` flag (see "restore last tune" in `App.tsx`).
- **Testing MIDI without hardware:**
  - Replace `navigator.requestMIDIAccess` with a fake `{ inputs: Map, onstatechange }` and click Connect MIDI.
  - To send notes, call `input.onmidimessage({ data: Uint8Array, timeStamp })`.
  - To simulate an unplug, delete the input from the map, set `state = "disconnected"` and fire `onstatechange({ port })`.
