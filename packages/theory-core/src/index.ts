export * from "./types";
export * from "./pitch";
export * from "./chords";
export * from "./harmonyCatcher";
export * from "./catchSummary";
export * from "./time";
export * from "./melody";
export * from "./melodyInput";
export { melodyFromMusicXml, type MusicXmlMelody, type MusicXmlOptions, type MusicXmlPart } from "./musicXml";
export * from "./voiceLeading";
export * from "./hiddenLine";
export * from "./scales";
export * from "./rules";
export * from "./rulesAdvanced";
export * from "./rulesResearch";
export * from "./ruleset";
export { dimTones, distribute, planeMotion, risingTone, splitBeats } from "./ruleKit";
export * from "./engine";
export * from "./pathway";
export * from "./pathwayEditor";
export * from "./chordCursor";
export * from "./improv";
export * from "./voicing";
export * from "./voicingForms";
export * from "./voicingEar";
export * from "./voiceTheTune";
export * from "./transpose";
export * from "./library";
export * from "./coach";
export * from "./drillSession";
export * from "./lineEval";
export * from "./analysis";
export * from "./band";
export * from "./vocabulary";
export * from "./motif";
export * from "./import/ireal";
export { someday } from "./fixtures/someday";
export { coopBlues } from "./fixtures/coopBlues";
import { coopBlues } from "./fixtures/coopBlues";
/** The tune the app opens on, seeds a fresh library with, and ships in the public demo: original, so copyright-free. */
export const referenceTune = coopBlues;
export { iGotRhythm, sunnySide } from "./fixtures/standards";
import { iGotRhythm, sunnySide } from "./fixtures/standards";
/** Tunes bundled with the app: the reference tune first, then public-domain standards (chord changes only). */
export const BUNDLED_TUNES = [coopBlues, sunnySide, iGotRhythm];
export { SUBSHEET_TUNES } from "./fixtures/subsheetTunes";
import { SUBSHEET_TUNES } from "./fixtures/subsheetTunes";
/**
 * A tune by id among the bundled ones and the SUB SHEET daily charts. The SUB SHEET charts are
 * reachable by link (`?tune=subsheet-0001`) but are not in `BUNDLED_TUNES`, so they never seed or list in a library.
 */
export const findBundledTune = (id: string) => [...BUNDLED_TUNES, ...SUBSHEET_TUNES].find((t) => t.id === id);
export * from "./control";
export * from "./srs";
export * from "./ears";
export * from "./concepts";
export * from "./learn";
export * from "./learn/canonical";
export * from "./explainTemplate";
