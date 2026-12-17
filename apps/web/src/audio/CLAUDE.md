# apps/web/src/audio: playback and the band

What this is: the sound path. `player.ts` (Tone-free front door), `engine.ts` and `band.ts` (the only Tone.js modules, lazy-loaded), the mixer, the ghost sax and the audio gate.

- Ask Itai before changing how anything sounds (band feel, tone, mix levels, swing): he judges sound by ear, and a test passing doesn't settle it.
- `toneIsolation.test.ts` guards the lazy Tone chunk. If it fails, fix the import, don't loosen the test.
- Checks: `npm test -w @reharm/web` (the audio tests run in it), an onset test for any timing change, and a listening list (tune, bar, laptop and phone speakers) in your reply.

The architecture rules for this folder are in `.claude/rules/web.md`; the repo's rules and definition of done are in the root `CLAUDE.md`.
