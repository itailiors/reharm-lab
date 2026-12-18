import type { MidiStatus } from "./useMidi";

/*
 * What every "🎹" MIDI button says, so a browser without Web MIDI (Safari, older Firefox) or one
 * that blocks it (Firefox asks for a site permission first) gets an answer on every page, not a
 * "Connect MIDI" button that does nothing. The ⌨ keys sit beside each button as the way in.
 */
export const MIDI_LABEL: Record<MidiStatus, string> = {
  idle: "Connect MIDI",
  unsupported: "No MIDI in this browser",
  requesting: "Connecting…",
  connected: "MIDI connected",
  "no-devices": "No MIDI devices found",
  denied: "MIDI blocked by the browser",
};

/** The longer why, as the button's tooltip and accessible description. */
export const MIDI_HELP: Partial<Record<MidiStatus, string>> = {
  unsupported: "This browser has no Web MIDI: Chrome or Edge on a computer have it. Meanwhile, play with the computer keyboard (⌨).",
  denied: "The browser blocked MIDI. Allow it from the address bar (Firefox asks you to add a site permission), then click again. Or play with the computer keyboard (⌨).",
  "no-devices": "Plug a MIDI keyboard in and click again. Or play with the computer keyboard (⌨).",
};
