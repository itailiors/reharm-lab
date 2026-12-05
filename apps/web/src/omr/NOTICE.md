# Third-party notices for `src/omr/`

Reading a page of printed music (the "Read the notes" button on a PDF or photo) runs entirely on the
player's device. Nothing about the page is sent anywhere; the only network request is the one-time
download of the model files, below.

- `copisteria/` is a JavaScript port of **copisteria**'s reader (Copyright 2026 KobiMusic,
  Apache License 2.0, <https://github.com/kobimusic/copisteria>), taken from
  <https://github.com/brunombo/OpticalMusicRecognition> (`src/pipeline/copisteria/`, which is MusicOCR,
  MIT, <https://github.com/pauldubois98/OpticalMusicRecognition>, plus that fork's `fingerings.js`,
  Apache-2.0). Licence texts: `copisteria/copisteria-Apache-2.0.txt` and `copisteria/MusicOCR-MIT.txt`.
  **Changed from the original:** `write.js` gained `setForcedReading` (read every staff as treble in a given
  key) and `index.js` re-exports what the worker needs; `index.d.ts` is new.
- **Model weights**, copista-2m (trunk, verifier) and the evidence model, Apache-2.0, converted to ONNX by
  `pauldubois98/musicocr-models` on Hugging Face. They are not bundled: `reader.ts` downloads them once from
  that repository, pinned to one commit and checked against a SHA-256 for each file, and keeps them in the
  browser's Cache API.
- **ONNX Runtime Web** 1.27.0 (Microsoft, MIT): the WebAssembly runtime the models run on.
