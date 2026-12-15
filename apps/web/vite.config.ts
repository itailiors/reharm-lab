import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { existsSync } from "node:fs";
import { defineConfig } from "vite";

// The Salamander piano, self-hosted (npm run fetch:piano). When its files are in public/, the app
// plays them from its own site, so the piano loads anywhere the page does, with no outside request.
const LOCAL_PIANO = existsSync(new URL("./public/audio/salamander/A4.mp3", import.meta.url));
// The upright bass and drum kit, self-hosted the same way (npm run fetch:sounds).
const LOCAL_BAND =
  existsSync(new URL("./public/audio/band/bass/E2.mp3", import.meta.url)) &&
  existsSync(new URL("./public/audio/band/drums/12851_0_FluidR3_GM_sf2_file.js", import.meta.url));

// GoatCounter (demo build only) is loaded from src/visitCounter.ts once the page has settled.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    "import.meta.env.VITE_LOCAL_PIANO": JSON.stringify(LOCAL_PIANO ? "1" : ""),
    "import.meta.env.VITE_LOCAL_BAND": JSON.stringify(LOCAL_BAND ? "1" : ""),
  },
  // the music-reading worker (src/omr) loads its runtime with a dynamic import, so it must be an ES module worker
  worker: { format: "es" },
  optimizeDeps: { exclude: ["onnxruntime-web"] },
  build: {
    rollupOptions: {
      // two pages: the app, and the Same Tune, New Mood page (moods/), which links into the app
      input: {
        main: new URL("./index.html", import.meta.url).pathname,
        moods: new URL("./moods/index.html", import.meta.url).pathname,
      },
      output: {
        // React changes far less often than the app: its own chunk stays cached across deploys.
        // (Tone.js, Rough.js and the lazy screens split themselves via dynamic import().)
        manualChunks(id) {
          if (/[\/]node_modules[\/](react|react-dom|scheduler)[\/]/.test(id)) return "react";
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:8787" },
  },
});
