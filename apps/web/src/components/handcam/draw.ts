import { prettySymbol, spellChroma } from "@reharm/theory-core";
import { isBlackKey, noteToPoint, whiteKeyWidth, type Calibration, type Point } from "./keyMap";
import type { Anim, Scene } from "./scene";

/*
 * Northgate Filament (reports/harmonic-xray/MOODBOARD.md, direction A), drawn on a canvas.
 * Raw hex on purpose: these are video colours, boosted for phone compression, and a canvas can't
 * read the app's CSS variables. Every colour is paired with a line style (solid double rail,
 * dashes, a triangle), and every line and label gets a dark outline so it survives 720p over skin
 * and white keys.
 */
export const FILAMENT = {
  outline: "#141210",
  guide: "#4FC3FF", // cyan: 3rds and 7ths, solid double rail
  tension: "#FFB627", // amber: 9/11/13, dashed
  sub: "#FF3B6B", // crimson: tritone sub
  upper: "#E6DEC8", // cream: upper-structure triangle
  resolve: "#38E8B0", // mint: resolution
  hit: "#FFFFFF",
} as const;
const CHORD_FONT = `"Barlow Condensed", "Roboto Condensed", "Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
const MONO_FONT = `"JetBrains Mono", ui-monospace, Consolas, monospace`;

/** Where the camera frame lands on the canvas (it may overhang: the canvas clips it). */
export interface FrameRect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface DrawOpts {
  cal: Calibration;
  frame: FrameRect;
  /** The chord symbol's box: 13–28% of the height on a phone frame. */
  hud: FrameRect;
  now: number;
  reduced: boolean;
  /** Show a tick on every calibrated key (while calibrating). */
  ticks?: boolean;
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** The camera (or the demo stage), darkened and desaturated about 35%, then vignetted: the dark stage. */
export function drawSource(ctx: CanvasRenderingContext2D, src: CanvasImageSource, frame: FrameRect, canvasW: number, canvasH: number) {
  ctx.fillStyle = FILAMENT.outline;
  ctx.fillRect(0, 0, canvasW, canvasH);
  // older Safari has no canvas filter: a dark wash instead (no desaturation)
  const canFilter = typeof (ctx as { filter?: unknown }).filter === "string";
  ctx.save();
  if (canFilter) ctx.filter = "saturate(65%) brightness(62%)";
  ctx.drawImage(src, frame.x, frame.y, frame.w, frame.h);
  ctx.restore();
  if (!canFilter) {
    ctx.fillStyle = "rgba(20,18,16,0.38)";
    ctx.fillRect(0, 0, canvasW, canvasH);
  }
  const g = ctx.createRadialGradient(canvasW / 2, canvasH / 2, Math.min(canvasW, canvasH) * 0.3, canvasW / 2, canvasH / 2, Math.hypot(canvasW, canvasH) * 0.6);
  g.addColorStop(0, "rgba(20,18,16,0)");
  g.addColorStop(1, "rgba(20,18,16,0.78)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvasW, canvasH);
}

/** Everything over the camera: rails, tension arcs, the triangle, the flashes and the chord HUD. */
export function drawOverlay(ctx: CanvasRenderingContext2D, scene: Scene, o: DrawOpts) {
  const { frame, cal } = o;
  const kw = whiteKeyWidth(cal, frame.w / frame.h) * frame.w; // one white key, in canvas px
  const u = Math.max(1.2, kw / 13); // line-weight unit: thick enough to survive compression
  const at = (note: number): Point | null => {
    const p = noteToPoint(cal, note);
    return p && { x: frame.x + p.x * frame.w, y: frame.y + p.y * frame.h };
  };
  const age = (a: Anim) => o.now - a.t0;
  const find = <K extends Anim["ev"]["kind"]>(k: K) => scene.anims.filter((a): a is Anim & { ev: Extract<Anim["ev"], { kind: K }> } => a.ev.kind === k);

  if (o.ticks) drawTicks(ctx, cal, at, kw, u);

  const sub = find("tritone-sub")[0];
  const resolved = find("resolution")[0];

  // a moving guide tone is named by its arc ("7→3"), so its rail takes no label of its own: they'd collide
  const moves = find("guide-tone").filter((a) => a.ev.from !== a.ev.to && at(a.ev.from) && at(a.ev.to));
  const namedByArc = new Set(moves.map((a) => a.ev.to));

  // 1 · guide tones: a cyan double rail standing on each 3rd/7th, its label flipping 3↔7 on a tritone sub
  const railH = kw * 2.4;
  for (const g of scene.view.guides) {
    const p = at(g.note);
    if (!p) continue;
    doubleRail(ctx, [p, { x: p.x, y: p.y - railH }], FILAMENT.guide, u);
    let flip = 1;
    if (sub && !o.reduced) flip = Math.abs(Math.cos(Math.PI * clamp01(age(sub) / 140))); // 140 ms flip
    if (!namedByArc.has(g.note)) label(ctx, g.label, p.x, p.y - railH - 9 * u, FILAMENT.guide, 15 * u, MONO_FONT, flip);
  }
  // 1 · the guide-tone move: the rail arcs to its new key in 120 ms, overshoots 4 px, settles in 80 ms
  for (const a of moves) {
    const from = at(a.ev.from)!;
    const to = at(a.ev.to)!;
    const t = age(a);
    const dir = Math.sign(to.x - from.x);
    let head = to.x;
    if (!o.reduced) {
      if (t < 120) head = from.x + (to.x + dir * 4 * u - from.x) * easeOut(t / 120);
      else if (t < 200) head = to.x + dir * 4 * u * (1 - (t - 120) / 80);
    }
    const y0 = from.y - railH;
    const y1 = to.y - railH;
    const lift = kw * 1.2 + Math.abs(to.x - from.x) * 0.25;
    const end = { x: head, y: y0 + (y1 - y0) * clamp01((head - from.x) / (to.x - from.x || 1)) };
    doubleArc(ctx, { x: from.x, y: y0 }, end, lift, FILAMENT.guide, u);
    label(ctx, `${a.ev.fromLabel}→${a.ev.toLabel}`, (from.x + to.x) / 2, Math.min(y0, y1) - lift * 0.75 - 10 * u, FILAMENT.guide, 14 * u, MONO_FONT);
  }

  // 2 · tensions: a dashed amber arch over the key, drawn in 90 ms, shaking with how hard it was hit
  const tensionAnim = new Map(find("tension").map((a) => [a.ev.note, a]));
  const calm = resolved ? clamp01(age(resolved) / 160) : 0;
  for (const [i, t] of scene.view.tensions.entries()) {
    const p = at(t.note);
    if (!p) continue;
    // neighbouring tensions alternate heights so their labels never collide
    const h = kw * (3.4 + 1.5 * (i % 2));
    const a = tensionAnim.get(t.note);
    const grow = a && !o.reduced ? easeOut(clamp01(age(a) / 90)) : 1;
    let shake = 0;
    if (a && !o.reduced && age(a) < 220) shake = Math.sin(age(a) * 0.35) * (1 - age(a) / 220) * (1 + 5 * a.force) * u;
    const top = { x: p.x + shake, y: p.y - h };
    ctx.save();
    ctx.translate(top.x, top.y);
    ctx.scale(1, grow);
    ctx.translate(-top.x, -top.y);
    stroke(ctx, (c) => {
      c.moveTo(p.x - kw * 0.55, p.y - kw * 0.4);
      c.bezierCurveTo(p.x - kw * 0.6, top.y + kw * 0.2, top.x - kw * 0.2, top.y, top.x, top.y);
    }, FILAMENT.tension, 3.2 * u, [8 * u, 6 * u]);
    ctx.restore();
    label(ctx, prettySymbol(t.label), top.x, top.y - 12 * u, FILAMENT.tension, 17 * u, MONO_FONT, grow);
  }

  // 4 · upper structure: the triad's keys snap into a cream triangle (100 ms)
  const upper = scene.view.upper;
  if (upper) {
    const pts = upper.notes.map(at);
    if (pts.every(Boolean)) {
      const [p0, p1, p2] = pts as Point[];
      const tri = [
        { x: p0.x, y: p0.y + kw * 0.3 },
        { x: p1.x, y: p1.y - kw * 1.6 },
        { x: p2.x + kw * 0.3, y: p2.y - kw * 0.6 },
      ];
      const ua = find("upper-structure")[0];
      const s = ua && !o.reduced ? 0.6 + 0.4 * easeOut(clamp01(age(ua) / 100)) : 1;
      const cx = (tri[0].x + tri[1].x + tri[2].x) / 3;
      const cy = (tri[0].y + tri[1].y + tri[2].y) / 3;
      stroke(ctx, (c) => {
        tri.forEach((q, i) => (i ? c.lineTo : c.moveTo).call(c, cx + (q.x - cx) * s, cy + (q.y - cy) * s));
        c.closePath();
      }, FILAMENT.upper, 3.4 * u);
    }
  }

  // 3 · tritone sub: the bass jumps a tritone in a crimson arc (110 ms)
  if (sub && scene.prev) {
    const from = at(scene.prev.notes[0]);
    const to = at(scene.now!.notes[0]);
    if (from && to) {
      const p = o.reduced ? 1 : easeOut(clamp01(age(sub) / 110));
      const end = { x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p };
      const lift = kw * 1.4;
      stroke(ctx, (c) => {
        c.moveTo(from.x, from.y + kw * 0.6);
        c.quadraticCurveTo((from.x + end.x) / 2, Math.max(from.y, end.y) + kw * 0.6 + lift, end.x, end.y + kw * 0.6);
      }, FILAMENT.sub, 3.2 * u);
      label(ctx, "TRITONE SUB", (from.x + to.x) / 2, Math.max(from.y, to.y) + kw * 0.6 + lift + 18 * u, FILAMENT.sub, 15 * u, MONO_FONT);
    }
  }

  // 5 · resolution: the tension dashes merge into one calm mint line across the chord (160 ms)
  if (resolved && scene.now) {
    const pts = scene.now.notes.map(at).filter((p): p is Point => !!p);
    if (pts.length > 1) {
      const y = Math.min(...pts.map((p) => p.y)) - kw * 1.1;
      const mid = (pts[0].x + pts[pts.length - 1].x) / 2;
      const half = ((pts[pts.length - 1].x - pts[0].x) / 2) * (o.reduced ? 1 : easeOut(calm));
      stroke(ctx, (c) => {
        c.moveTo(mid - half, y);
        c.lineTo(mid + half, y);
      }, FILAMENT.resolve, 4 * u);
    }
  }

  drawHud(ctx, scene, o);

  // 5 · the one-frame mint flash on the landing (capped at 3 flashes a second; none with reduced motion)
  if (resolved?.flash && !o.reduced && age(resolved) < 34) {
    ctx.fillStyle = "rgba(56,232,176,0.28)";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
}

/** 6 · the chord symbol: swaps on the strike with a 1.12→1.00 punch (140 ms) and a 2-frame white hit; split over an upper structure. */
function drawHud(ctx: CanvasRenderingContext2D, scene: Scene, o: DrawOpts) {
  const chord = scene.now?.chord;
  if (!chord) return;
  const change = scene.anims.find((a) => a.ev.kind === "chord-change");
  const upperHit = scene.anims.find((a) => a.ev.kind === "upper-structure");
  const sub = scene.anims.some((a) => a.ev.kind === "tritone-sub");
  const t = change ? o.now - change.t0 : Infinity;
  const scale = o.reduced ? 1 : 1 + 0.12 * (1 - easeOut(clamp01(t / 140)));
  const white = !o.reduced && ((change?.flash && t < 34) || (upperHit?.flash && o.now - upperHit.t0 < 34));
  const text = prettySymbol(chord.symbol).replace(/[()]/g, "").replace(/,/g, "");
  const upper = scene.view.upper ? prettySymbol(scene.view.upper.triad) : null;
  const { x, y, w, h } = o.hud;
  const size = Math.min(h * 0.62, w / Math.max(4, (upper ? text.length + upper.length + 3 : text.length) * 0.48));
  ctx.save();
  ctx.translate(x + w / 2, y + h * 0.55);
  ctx.scale(scale, scale);
  const main = sub ? FILAMENT.sub : FILAMENT.hit;
  if (upper) {
    // "E / G13♭9": the triad in cream over the chord it colours
    ctx.font = `800 ${size}px ${CHORD_FONT}`;
    const left = `${upper} /`;
    const lw = ctx.measureText(left + " ").width;
    const rw = ctx.measureText(text).width;
    const start = -(lw + rw) / 2;
    label(ctx, left, start + lw / 2 - size * 0.08, 0, white ? FILAMENT.hit : FILAMENT.upper, size, CHORD_FONT, 1, "800");
    label(ctx, text, start + lw + rw / 2, 0, white ? FILAMENT.hit : main, size, CHORD_FONT, 1, "800");
  } else {
    label(ctx, text, 0, 0, white ? FILAMENT.hit : main, size, CHORD_FONT, 1, "800");
  }
  if (sub) label(ctx, `sub V · ${spellChroma((scene.anims.find((a) => a.ev.kind === "tritone-sub")!.ev as { fromRoot: number }).fromRoot)}7 → ${chord.root}7`, 0, size * 0.68, FILAMENT.sub, size * 0.3, MONO_FONT);
  ctx.restore();
}

/** While calibrating: a tick on every key, C's named, so you can see the map line up with the keys. */
function drawTicks(ctx: CanvasRenderingContext2D, cal: Calibration, at: (n: number) => Point | null, kw: number, u: number) {
  for (let n = cal.lowNote; n <= cal.highNote; n++) {
    const p = at(n);
    if (!p) continue;
    const black = isBlackKey(n);
    stroke(ctx, (c) => {
      c.moveTo(p.x, p.y - (black ? kw * 0.9 : kw * 0.4));
      c.lineTo(p.x, p.y + (black ? -kw * 0.3 : kw * 0.4));
    }, black ? FILAMENT.tension : FILAMENT.guide, 2 * u);
    if (n % 12 === 0) label(ctx, `C${n / 12 - 1}`, p.x, p.y + kw * 1.2, FILAMENT.guide, 12 * u, MONO_FONT);
  }
}

/** A path stroked twice: the dark outline, then the colour. */
function stroke(ctx: CanvasRenderingContext2D, path: (c: CanvasRenderingContext2D) => void, color: string, width: number, dash: number[] = []) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash(dash);
  ctx.beginPath();
  path(ctx);
  ctx.strokeStyle = FILAMENT.outline;
  ctx.lineWidth = width + 5;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function doubleRail(ctx: CanvasRenderingContext2D, [a, b]: [Point, Point], color: string, u: number) {
  const gap = 3.2 * u;
  for (const s of [-1, 1]) {
    stroke(ctx, (c) => {
      c.moveTo(a.x + s * gap, a.y);
      c.lineTo(b.x + s * gap, b.y);
    }, color, 2.4 * u);
  }
}

function doubleArc(ctx: CanvasRenderingContext2D, a: Point, b: Point, lift: number, color: string, u: number) {
  const gap = 3.2 * u;
  for (const s of [-1, 1]) {
    stroke(ctx, (c) => {
      c.moveTo(a.x, a.y + s * gap);
      c.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - lift + s * gap, b.x, b.y + s * gap);
    }, color, 2.4 * u);
  }
}

/** Text with a dark outline; `squash` (0–1) flattens it vertically for the label flip and draw-in. */
function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, size: number, font: string, squash = 1, weight = "700") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, Math.max(0.02, squash));
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, size * 0.14);
  ctx.strokeStyle = FILAMENT.outline;
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** The camera-less demo backdrop: a 61-key keyboard seen from above, held keys lit. */
export function drawDemoKeyboard(ctx: CanvasRenderingContext2D, cal: Calibration, held: ReadonlySet<number>) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const wood = ctx.createLinearGradient(0, 0, 0, H);
  wood.addColorStop(0, "#3a2418");
  wood.addColorStop(1, "#1d120c");
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, W, H);
  const kw = whiteKeyWidth(cal, W / H) * W;
  const y = cal.low.y * H;
  const top = y - kw * 2.8;
  const bottom = y + kw * 3.4;
  for (const black of [false, true]) {
    for (let n = cal.lowNote; n <= cal.highNote; n++) {
      if (isBlackKey(n) !== black) continue;
      const p = noteToPoint(cal, n)!;
      const x = p.x * W;
      const on = held.has(n);
      if (!black) {
        ctx.fillStyle = on ? "#f4d9a0" : "#ece6d8";
        ctx.fillRect(x - kw / 2 + 1, top, kw - 2, bottom - top);
      } else {
        ctx.fillStyle = on ? "#8a6a2a" : "#151311";
        ctx.fillRect(x - kw * 0.3, top, kw * 0.6, (bottom - top) * 0.6);
      }
    }
  }
  ctx.fillStyle = "#120b07";
  ctx.fillRect(0, top - kw * 0.5, W, kw * 0.5);
}
