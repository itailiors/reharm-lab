/// <reference types="node" />
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { referenceTune, sortedHarmony } from "@reharm/theory-core";
import { HiddenLineSlot } from "./HiddenLineSlot";
import { LINE_ON, lineFlagOn } from "./lineFlag";

/*
 * The Hidden Line is additive behind `?line=1` (DESIGN.md §1, Itai's decision 2026-11-30). With
 * no flag, Study must render exactly as before: the slot renders nothing, App.tsx carries only the
 * two marked lines, LeadSheet.tsx is untouched, and the feature's code is never fetched.
 */
const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const app = read("../../App.tsx");
const slot = read("./HiddenLineSlot.tsx");

describe("the ?line=1 flag", () => {
  it("is on only for line=1", () => {
    expect(lineFlagOn("?line=1")).toBe(true);
    expect(lineFlagOn("?tune=coop-blues&line=1&level=2")).toBe(true);
    for (const off of [null, undefined, "", "?", "?line=0", "?line=true", "?line", "?lines=1", "?tune=x"]) expect(lineFlagOn(off), String(off)).toBe(false);
  });

  it("is off where there is no page (and so in these tests)", () => {
    expect(LINE_ON).toBe(false);
  });
});

describe("flag off: Study renders exactly as before", () => {
  const props = {
    tune: referenceTune,
    original: sortedHarmony(referenceTune),
    chords: sortedHarmony(referenceTune),
    moves: [],
    level: 2,
    view: "reharm" as const,
    perSystem: 4 as const,
    lastBar: 12,
    playhead: null,
    playing: false,
    narrow: false,
    touchFirst: false,
  };

  it("the slot renders nothing: no element, no overlay, no listeners", () => {
    expect(HiddenLineSlot(props)).toBeNull();
  });

  it("with ?line=1 on the page the slot mounts the feature (latched when the module loads)", async () => {
    vi.resetModules();
    vi.stubGlobal("window", { location: { search: "?tune=coop-blues&line=1" } });
    try {
      const on = await import("./HiddenLineSlot");
      const el = on.HiddenLineSlot(props);
      expect(el).not.toBeNull();
      expect(el!.props).toEqual(props);
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it("with ?line=1 the line still starts hidden: the slot is one chip, nothing else (and when storage fails)", async () => {
    const stores: Record<string, unknown> = {
      empty: { getItem: () => null, setItem: () => {} },
      off: { getItem: () => "0", setItem: () => {} },
      throws: {
        getItem: () => {
          throw new Error("SecurityError");
        },
        setItem: () => {
          throw new Error("SecurityError");
        },
      },
    };
    for (const [name, localStorage] of Object.entries(stores)) {
      vi.resetModules();
      vi.stubGlobal("window", { location: { search: "?line=1" }, localStorage });
      try {
        const on = await import("./HiddenLineSlot");
        const html = renderToStaticMarkup(createElement(on.HiddenLineSlot, props));
        expect(html, name).toContain('data-hidden-line-slot="hidden"');
        expect(html, name).toContain("Show the hidden line");
        expect(html, name).toContain('aria-expanded="false"');
        // no overlay, no ribbon, no play-it strip, no pills, no heading
        expect(html, name).not.toMatch(/data-hidden-line-overlay|data-hidden-line-ribbon|data-hidden-line-explain|Hear the line|Now you play it|The Hidden Line/);
        expect(html.match(/<button/g), name).toHaveLength(1);
      } finally {
        vi.unstubAllGlobals();
        vi.resetModules();
      }
    }
  });

  it("App.tsx mentions the feature on exactly two lines, both marked [hidden-line]", () => {
    const lines = app.split("\n").filter((l) => /HiddenLine|hidden-line|components\/line\//.test(l));
    expect(lines).toHaveLength(2);
    for (const l of lines) expect(l).toMatch(/\[hidden-line\]/);
    expect(lines[0]).toMatch(/^import \{ HiddenLineSlot \} from "\.\/components\/line\/HiddenLineSlot"; \/\/ \[hidden-line\]$/);
    // a JSX comment right against the element: no whitespace text node is added next to it
    expect(lines[1].trim()).toMatch(/^\{\/\* \[hidden-line\] \*\/\}<HiddenLineSlot [^>]*\/>$/);
  });

  it("the slot sits inside the lead sheet's box, after #lead-sheet-bars", () => {
    const bars = app.indexOf('<div id="lead-sheet-bars">');
    const mount = app.indexOf("<HiddenLineSlot ");
    expect(bars).toBeGreaterThan(0);
    expect(mount).toBeGreaterThan(bars);
  });

  it("LeadSheet.tsx knows nothing of it", () => {
    expect(read("../LeadSheet.tsx")).not.toMatch(/HiddenLine|hidden-line|\?line/);
  });

  it("the feature's code is only loaded lazily (no static import of HiddenLine)", () => {
    const imports = slot.match(/^import[^;]+;/gm) ?? [];
    expect(imports.some((l) => /["']\.\/HiddenLine["']/.test(l))).toBe(false);
    expect(slot).toMatch(/lazy\(\(\) => import\("\.\/HiddenLine"\)\)/);
    // and the gate comes first, before any hook or element
    expect(slot).toMatch(/export function HiddenLineSlot\(props: HiddenLineProps\) \{\n\s+if \(!LINE_ON\) return null;/);
  });
});

describe("the feature writes nothing (demo mode spends nothing and writes nothing)", () => {
  const code = (f: string) => read(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  const SOURCES = [
    "./HiddenLine.tsx",
    "./HiddenLineSlot.tsx",
    "./LineChip.tsx",
    "./LineTour.tsx",
    "./lineCopy.ts",
    "./lineFlag.ts",
    "./lineGeometry.ts",
    "./lineScore.ts",
    "./lineRibbon.ts",
    "./lineStyle.ts",
    "./lineTourState.ts",
    "./PhraseRibbon.tsx",
    "./playItKeys.ts",
  ];

  it("no storage, no fetch, no beacon in components/line (outside linePrefs.ts)", () => {
    for (const f of SOURCES) expect(code(f), f).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|sendBeacon|\/api\//);
  });

  it("linePrefs.ts keeps only three viewer preferences in localStorage, and sends nothing", () => {
    const src = code("./linePrefs.ts");
    expect(src).not.toMatch(/sessionStorage|indexedDB|fetch\(|sendBeacon|\/api\//);
    expect(src.match(/localStorage/g)).toHaveLength(1);
    expect([...src.matchAll(/"(reharm\.[^"]+)"/g)].map((m) => m[1])).toEqual(["reharm.line.shown", "reharm.line.tourDone", "reharm.line.hintSeen"]);
  });

  it("takes notes only from the note bus, and sound only through the player facade", () => {
    const src = read("./HiddenLine.tsx");
    const imports = src.match(/^import[^;]+;/gm) ?? [];
    expect(imports.some((l) => /from "tone"|useMidi/.test(l))).toBe(false);
    // qwerty.ts only for what is printed on the keys (its letter map and whether it is on), never
    // its input (the `qwerty` object, installQwertyKeys): the notes still come in on the note bus
    const qw = imports.filter((l) => /qwerty/.test(l));
    expect(qw).toEqual(['import { QWERTY_LABELS, useQwerty } from "../../midi/qwerty";']);
    expect(imports.some((l) => /midi\/noteBus/.test(l))).toBe(true);
    expect(imports.some((l) => /audio\/player/.test(l))).toBe(true);
  });

  it("uses theme tokens, never raw hex", () => {
    for (const f of ["./HiddenLine.tsx", "./HiddenLineSlot.tsx", "./PhraseRibbon.tsx", "./LineChip.tsx", "./LineTour.tsx", "./lineStyle.ts"]) expect(read(f), f).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});
