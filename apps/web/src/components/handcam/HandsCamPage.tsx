import { prettySymbol } from "@reharm/theory-core";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { prefersReducedMotion } from "../../device/media";
import { useChordStrikes, useNoteBus } from "../../midi/noteBus";
import type { MidiStatus } from "../../midi/useMidi";
import { DEMO_CALIBRATION, DEMO_STRIKE_MS, DEMO_STRIKES } from "./demo";
import { drawDemoKeyboard, drawOverlay, drawSource, FILAMENT } from "./draw";
import { EXPORT_CAMERA_BAND, EXPORT_H, EXPORT_HUD, EXPORT_W, exportFrame, nextFocus, pickMime, type Focus } from "./exportLayout";
import { loadCalibration, RANGES, saveCalibration, type Calibration, type Point } from "./keyMap";
import { EMPTY_SCENE, strike, type Scene } from "./scene";

type CameraState = "off" | "starting" | "on" | "denied" | "unsupported" | "error";
const STAGE_W = 1280;
const STAGE_H = 720;

const MIDI_NOTE: Partial<Record<MidiStatus, string>> = {
  unsupported: "This browser has no Web MIDI (Chrome or Edge on a computer have it). The demo still works.",
  denied: "MIDI access was blocked. Allow it from the address bar, or play the demo.",
  "no-devices": "No MIDI keyboard found. Plug one in (it connects by itself), or play the demo.",
};
const CAMERA_NOTE: Partial<Record<CameraState, string>> = {
  denied: "The camera was blocked. Allow it from the address bar, then press Start camera again.",
  unsupported: "No camera access here (it needs HTTPS and a browser with getUserMedia).",
  error: "The camera didn't start (is another app using it?).",
};

/**
 * Harmonic X-Ray (code folder: handcam, to stay clear of the Engine X-ray in components/xray): film your hands from above while you play,
 * and the page names each chord and draws its voice leading over the keys, then records a 9:16
 * clip for a phone. Notes come from the note bus (MIDI, or the computer keyboard), or from the
 * built-in demo; with no camera the keys are drawn instead.
 */
export function HandsCamPage({ midiStatus, onConnectMidi, onClose }: { midiStatus: MidiStatus; onConnectMidi: () => void; onClose: () => void }) {
  const [cal, setCal] = useState<Calibration>(loadCalibration);
  const [camera, setCamera] = useState<CameraState>("off");
  const [demo, setDemo] = useState(false);
  const [calibrating, setCalibrating] = useState(false);
  const [recording, setRecording] = useState(false);
  const [withMic, setWithMic] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [chordText, setChordText] = useState("");

  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene>(EMPTY_SCENE);
  const focus = useRef<Focus | null>(null);
  const held = useRef(new Set<number>());
  const velocity = useRef(new Map<number, number>());
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const calRef = useRef(cal);
  calRef.current = cal;
  const calibratingRef = useRef(calibrating);
  calibratingRef.current = calibrating;
  const cameraOn = camera === "on";
  const cameraOnRef = useRef(cameraOn);
  cameraOnRef.current = cameraOn;

  const onStrike = (notes: readonly number[], vel: number) => {
    scene.current = strike(scene.current, notes, vel, performance.now());
    if (scene.current.now) focus.current = nextFocus(focus.current, notes, cameraOnRef.current ? calRef.current : DEMO_CALIBRATION);
    setChordText(scene.current.now?.chord?.symbol ?? "");
  };

  // live notes: MIDI or the computer keyboard, one strike per settled chord (the demo pauses them)
  useNoteBus((m) => {
    if (m.type === "on") {
      held.current.add(m.note);
      velocity.current.set(m.note, m.velocity);
    } else held.current.delete(m.note);
  }, !demo);
  useChordStrikes((notes) => onStrike(notes, Math.max(...notes.map((n) => velocity.current.get(n) ?? 90))), !demo, 3);

  // the demo: a ii–V–I with an upper structure and a tritone sub, one chord every 2 s
  useEffect(() => {
    if (!demo) return;
    scene.current = EMPTY_SCENE;
    focus.current = null;
    let i = 0;
    const play = () => {
      const s = DEMO_STRIKES[i++ % DEMO_STRIKES.length];
      held.current = new Set(s.notes);
      onStrike(s.notes, s.velocity);
    };
    play();
    const id = setInterval(play, DEMO_STRIKE_MS);
    return () => {
      clearInterval(id);
      held.current = new Set();
    };
  }, [demo]);

  // one drawing loop for the stage and the 9:16 frame; the overlay itself only changes on a strike
  useEffect(() => {
    const backdrop = document.createElement("canvas");
    backdrop.width = STAGE_W;
    backdrop.height = STAGE_H;
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const v = video.current;
      const live = cameraOnRef.current && v && v.videoWidth > 0;
      const c = live ? calRef.current : DEMO_CALIBRATION;
      const src: CanvasImageSource = live ? v : backdrop;
      const w = live ? v.videoWidth : STAGE_W;
      const h = live ? v.videoHeight : STAGE_H;
      if (!live) drawDemoKeyboard(backdrop.getContext("2d")!, DEMO_CALIBRATION, held.current);
      const now = performance.now();
      const reduced = prefersReducedMotion();

      const st = stage.current;
      if (st) {
        if (st.width !== w || st.height !== h) (st.width = w), (st.height = h);
        const ctx = st.getContext("2d")!;
        const rect = { x: 0, y: 0, w, h };
        drawSource(ctx, src, rect, w, h);
        drawOverlay(ctx, scene.current, { cal: c, frame: rect, hud: { x: w * 0.05, y: h * 0.13, w: w * 0.9, h: h * 0.15 }, now, reduced, ticks: calibratingRef.current && !!live });
      }
      const pv = preview.current;
      if (pv) {
        const ctx = pv.getContext("2d")!;
        const rect = exportFrame(c, w, h, focus.current);
        drawSource(ctx, src, rect, EXPORT_W, EXPORT_H);
        ctx.fillStyle = FILAMENT.outline;
        ctx.fillRect(0, 0, EXPORT_W, EXPORT_CAMERA_BAND.top);
        ctx.fillRect(0, EXPORT_CAMERA_BAND.bottom, EXPORT_W, EXPORT_H - EXPORT_CAMERA_BAND.bottom);
        drawOverlay(ctx, scene.current, { cal: c, frame: rect, hud: EXPORT_HUD, now, reduced });
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  // leaving the page: let the camera, the mic and any recording go
  useEffect(
    () => () => {
      if (recorder.current?.state === "recording") recorder.current.stop();
      stream.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !recording) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, recording]);

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) return setCamera("unsupported");
    setCamera("starting");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 }, facingMode: "environment" }, audio: false });
      stream.current = s;
      if (video.current) {
        video.current.srcObject = s;
        await video.current.play().catch(() => {});
      }
      setCamera("on");
    } catch (err) {
      setCamera((err as DOMException)?.name === "NotAllowedError" ? "denied" : "error");
    }
  }

  async function startRecording() {
    const pv = preview.current;
    if (!pv || typeof MediaRecorder === "undefined") return setNote("This browser can't record video.");
    const pick = pickMime((t) => MediaRecorder.isTypeSupported(t));
    if (!pick) return setNote("This browser can't record MP4 or WebM.");
    const out = pv.captureStream(30);
    let mic: MediaStream | null = null;
    if (withMic) {
      try {
        // the piano as it sounds in the room: no voice processing
        mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        mic.getAudioTracks().forEach((t) => out.addTrack(t));
      } catch {
        setNote("The microphone was blocked, so this clip is silent.");
      }
    }
    const chunks: Blob[] = [];
    const r = new MediaRecorder(out, { mimeType: pick.mime, videoBitsPerSecond: 8_000_000 });
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    r.onstop = () => {
      mic?.getTracks().forEach((t) => t.stop());
      setRecording(false);
      if (!chunks.length) return;
      const url = URL.createObjectURL(new Blob(chunks, { type: pick.mime.split(";")[0] }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `harmonic-x-ray-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-")}.${pick.ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    };
    recorder.current = r;
    r.start(1000);
    setRecording(true);
    setNote(null);
  }

  // calibration: drag the two handles onto the lowest and highest keys you can see
  const drag = (which: "low" | "high") => (e: ReactPointerEvent<HTMLButtonElement>) => {
    const el = wrap.current;
    if (!el) return;
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const p: Point = { x: Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height)) };
      setCal((c) => ({ ...c, [which]: p }));
    };
    const up = () => {
      handle.removeEventListener("pointermove", move);
      saveCalibration(calRef.current);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up, { once: true });
    handle.addEventListener("pointercancel", up, { once: true });
  };
  const setRange = (label: string) => {
    const r = RANGES.find((x) => x.label === label);
    if (!r) return;
    const next = { ...cal, lowNote: r.low, highNote: r.high };
    setCal(next);
    saveCalibration(next);
  };
  const range = RANGES.find((r) => r.low === cal.lowNote && r.high === cal.highNote)?.label ?? "";

  const btn = "cursor-pointer rounded-full border-2 px-4 py-1.5 font-bold disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:min-h-11";
  const midiNote = MIDI_NOTE[midiStatus];
  const cameraNote = CAMERA_NOTE[camera];

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{ background: FILAMENT.outline, color: FILAMENT.upper }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="handcam-h"
      data-handcam
    >
      <div className="mx-auto flex max-w-[1500px] flex-col gap-3 p-3 md:p-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            {/* the app's h2 ink is navy, unreadable on this dark page */}
            <h2 id="handcam-h" className="text-2xl font-extrabold uppercase tracking-wide" style={{ color: FILAMENT.upper }}>
              🎥 Harmonic X-Ray <span className="text-sm font-normal opacity-70">beta</span>
            </h2>
            <p className="text-sm opacity-75">Film your hands from above: each chord is named live, with its voice leading drawn over the keys.</p>
          </div>
          <button type="button" onClick={onClose} disabled={recording} aria-label="Close Harmonic X-Ray" className="cursor-pointer text-3xl leading-none disabled:opacity-40">
            ×
          </button>
        </header>

        <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Harmonic X-Ray controls">
          <button type="button" className={btn} style={{ borderColor: FILAMENT.guide }} onClick={() => void startCamera()} disabled={cameraOn || camera === "starting"}>
            {cameraOn ? "📷 Camera on" : camera === "starting" ? "Starting…" : "📷 Start camera"}
          </button>
          {midiStatus !== "connected" && midiStatus !== "unsupported" && (
            <button type="button" className={btn} style={{ borderColor: FILAMENT.guide }} onClick={onConnectMidi} disabled={midiStatus === "requesting"}>
              🎹 Connect MIDI
            </button>
          )}
          <button type="button" className={btn} style={{ borderColor: FILAMENT.tension }} aria-pressed={demo} onClick={() => setDemo(!demo)}>
            {demo ? "■ Stop demo" : "▶ Play demo"}
          </button>
          <button type="button" className={btn} style={{ borderColor: FILAMENT.upper }} aria-pressed={calibrating} onClick={() => setCalibrating(!calibrating)} disabled={!cameraOn}>
            {calibrating ? "✓ Done calibrating" : "↔ Calibrate keys"}
          </button>
          <span className="mx-1 h-6 w-px opacity-30" style={{ background: FILAMENT.upper }} aria-hidden />
          <button
            type="button"
            className={btn}
            style={{ borderColor: FILAMENT.sub, background: recording ? FILAMENT.sub : undefined, color: recording ? FILAMENT.outline : undefined }}
            onClick={() => (recording ? recorder.current?.stop() : void startRecording())}
          >
            {recording ? "■ Stop and download" : "● Record 9:16"}
          </button>
          <label className="flex cursor-pointer items-center gap-1.5 text-sm">
            <input type="checkbox" checked={withMic} disabled={recording} onChange={(e) => setWithMic(e.target.checked)} /> with mic audio
          </label>
        </div>

        <div role="status" className="space-y-1 text-sm" style={{ color: FILAMENT.tension }}>
          {midiNote && !demo && <p>{midiNote}</p>}
          {cameraNote && <p>{cameraNote}</p>}
          {!cameraOn && <p className="opacity-80">No camera yet: the keys are drawn instead, so the demo and your MIDI keyboard still show the overlay.</p>}
          {note && <p>{note}</p>}
        </div>

        {calibrating && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border p-2 text-sm" style={{ borderColor: FILAMENT.upper }}>
            <span>Drag ◀ onto the centre of the lowest key you can see and ▶ onto the highest, then pick your keyboard.</span>
            <label className="flex items-center gap-1.5">
              Keys
              <select value={range} onChange={(e) => setRange(e.target.value)} className="rounded border px-1 py-0.5" style={{ background: FILAMENT.outline, borderColor: FILAMENT.upper }}>
                {!range && <option value="">custom</option>}
                {RANGES.map((r) => (
                  <option key={r.label}>{r.label}</option>
                ))}
              </select>
            </label>
          </div>
        )}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <div ref={wrap} className="relative min-w-0 flex-1 overflow-hidden rounded-lg">
            <canvas ref={stage} width={STAGE_W} height={STAGE_H} className="block h-auto w-full" aria-label={chordText ? `Harmonic X-Ray: ${prettySymbol(chordText)}` : "Harmonic X-Ray: waiting for a chord"} role="img" />
            {calibrating &&
              (["low", "high"] as const).map((which) => (
                <button
                  key={which}
                  type="button"
                  aria-label={which === "low" ? "Lowest key handle" : "Highest key handle"}
                  onPointerDown={drag(which)}
                  className="absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none items-center justify-center rounded-full border-2 text-lg font-bold"
                  style={{ left: `${cal[which].x * 100}%`, top: `${cal[which].y * 100}%`, borderColor: FILAMENT.outline, background: FILAMENT.upper, color: FILAMENT.outline }}
                >
                  {which === "low" ? "◀" : "▶"}
                </button>
              ))}
          </div>
          <figure className="mx-auto w-[min(100%,270px)] shrink-0">
            <canvas ref={preview} width={EXPORT_W} height={EXPORT_H} className="block h-auto w-full rounded-lg border" style={{ borderColor: FILAMENT.upper }} aria-hidden />
            <figcaption className="mt-1 text-center text-xs opacity-75">The 9:16 clip ({EXPORT_W}×{EXPORT_H}). The bottom fifth stays clear for the app's buttons.</figcaption>
          </figure>
        </div>
        <p className="sr-only" aria-live="polite">
          {chordText && prettySymbol(chordText)}
        </p>
        <video ref={video} muted playsInline className="pointer-events-none absolute h-px w-px opacity-0" aria-hidden />
      </div>
    </div>
  );
}
