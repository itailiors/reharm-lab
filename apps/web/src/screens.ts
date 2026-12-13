import { lazyWithPreload } from "./lazy";

// Split out of the main bundle: each is only needed after a click (or on a return visit
// straight into Practice Mode), and all of them are prefetched once the page is idle.
export const LibraryDrawer = lazyWithPreload(() => import("./components/library/LibraryDrawer").then((m) => m.LibraryDrawer));
export const CoachPage = lazyWithPreload(() => import("./components/coach/CoachPage").then((m) => m.CoachPage));
export const ChangesPage = lazyWithPreload(() => import("./components/changes/ChangesPage").then((m) => m.ChangesPage));
export const VoicingsPage = lazyWithPreload(() => import("./components/voicings/VoicingsPage").then((m) => m.VoicingsPage));
// The X-ray (and, inside it, the Proof tab's fast-check worker) only loads when opened.
export const PracticeDashboard = lazyWithPreload(() => import("./components/progress/PracticeDashboard").then((m) => m.PracticeDashboard));
export const EngineXRay = lazyWithPreload(() => import("./components/xray/EngineXRay").then((m) => m.EngineXRay));
// Harmonic X-Ray (camera + overlay + 9:16 recorder) only loads when opened from More tools; never prefetched.
export const HandsCamPage = lazyWithPreload(() => import("./components/handcam/HandsCamPage").then((m) => m.HandsCamPage));
export const PracticeMode =lazyWithPreload(() => import("./components/practice/PracticeMode").then((m) => m.PracticeMode));
// Study's heatmap sits in the folded "Solo over it" panel (shared with Practice Mode's chunk).
export const ImprovHeatmap = lazyWithPreload(() => import("./components/practice/ImprovHeatmap").then((m) => m.ImprovHeatmap));
