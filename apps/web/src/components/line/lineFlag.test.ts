/// <reference types="node" />
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { referenceTune, sortedHarmony } from "@reharm/theory-core";
import { HiddenLineSlot } from "./HiddenLineSlot";
import { LINE_ON, lineFlagOn, withLineFlag } from "./lineFlag";

/*
 * The Hidden Line is additive behind `?line=1` (DESIGN.md §1, Itai's decision 2026-11-30). With
 * no flag, Study must render exactly as before: the slot renders nothing, App.tsx carries only the
 * three marked lines (and the address rewrite is unchanged), LeadSheet.tsx is untouched, and the
 * feature's code is never fetched.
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

describe("withLineFlag: App's address rewrite keeps ?line=1", () => {
  it("off: returns the address unchanged (also by default, since the flag is off here)", () => {
    for (const s of ["", "?tune=coop-blues&level=2", "?line=0", "?line=1", "?move=tt@3.1,dim@5.1"]) {
      expect(withLineFlag(s, false), s).toBe(s);
      expect(withLineFlag(s), s).toBe(s);
    }
  });

  it("on with an empty address: ?line=1", () => {
    expect(withLineFlag("", true)).toBe("?line=1");
    expect(withLineFlag("?", true)).toBe("?line=1");
  });

  it("on with other parameters: appends line=1 and keeps them as written (no re-encoding)", () => {
    expect(withLineFlag("?tune=coop-blues&level=2", true)).toBe("?tune=coop-blues&level=2&line=1");
    expect(withLineFlag("?move=tt@3.1&picks=a@1.1,b@2.1&key=Bb", true)).toBe("?move=tt@3.1&picks=a@1.1,b@2.1&key=Bb&line=1");
    expect(withLineFlag("?lines=1", true)).toBe("?lines=1&line=1");
  });

  it("on with line already there: exactly one line=1, in place, and idempotent", () => {
    expect(withLineFlag("?line=1", true)).toBe("?line=1");
    expect(withLineFlag("?line=1&tune=x", true)).toBe("?line=1&tune=x");
    expect(withLineFlag("?tune=x&line=1&line=1&level=3", true)).toBe("?tune=x&line=1&level=3");
    expect(withLineFlag("?tune=x&line&level=3", true)).toBe("?tune=x&line=1&level=3");
    for (const s of ["", "?tune=x", "?line=1&line=1", "?a=1&line=0"]) {
      const once = withLineFlag(s, true);
      expect(once.match(/(^|[?&])line=1(&|$)/g), s).toHaveLength(1);
      expect(withLineFlag(once, true), s).toBe(once);
      expect(lineFlagOn(once), s).toBe(true);
    }
  });

  it("documented: ?line=0 with the flag on becomes line=1 (the flag is latched for the visit)", () => {
    expect(withLineFlag("?line=0", true)).toBe("?line=1");
    expect(withLineFlag("?tune=x&line=0", true)).toBe("?tune=x&line=1");
  });

  it("is what the slot module re-exports for App's marked import line", () => {
    expect(slot).toMatch(/^export \{ withLineFlag \} from "\.\/lineFlag";$/m);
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

  it("App.tsx and useShareableLink.ts mention the feature on four lines in all, each marked [hidden-line]", () => {
    const marked = (src: string) => src.split("\n").filter((l) => /HiddenLine|hidden-line|components\/line\/|withLineFlag/.test(l));
    const lines = marked(app);
    expect(lines).toHaveLength(2);
    for (const l of lines) expect(l).toMatch(/\[hidden-line\]/);
    expect(app.match(/\[hidden-line\]/g)).toHaveLength(2);
    expect(lines[0]).toMatch(/^import \{ HiddenLineSlot \} from "\.\/components\/line\/HiddenLineSlot"; \/\/ \[hidden-line\]$/);
    // a JSX comment right against the element: no whitespace text node is added next to it
    expect(lines[1].trim()).toMatch(/^\{\/\* \[hidden-line\] \*\/\}<HiddenLineSlot [^>]*\/>$/);
    // the address rewrite (App's link hook) keeps ?line=1; the share-link builder is untouched
    const link = read("../../useShareableLink.ts");
    const linkLines = marked(link);
    expect(linkLines).toHaveLength(2);
    expect(link.match(/\[hidden-line\]/g)).toHaveLength(2);
    expect(linkLines[0]).toBe('import { withLineFlag } from "./components/line/HiddenLineSlot"; // [hidden-line]');
    expect(linkLines[1].trim()).toBe("const next = withLineFlag(writeDeepLink(linkState)); // [hidden-line]");
    expect(link).toContain("const url = origin + pathname + writeDeepLink({ ...linkState, play: true });");
  });

  it("the slot sits inside the lead sheet's box, right under the transport row and before the bars", () => {
    const section = app.indexOf('<section aria-labelledby="lead-sheet-h">');
    const transport = app.indexOf("<TransportBar");
    const mount = app.indexOf("<HiddenLineSlot ");
    const bars = app.indexOf('<div id="lead-sheet-bars">');
    const sheet = app.indexOf("<LeadSheet");
    expect(section).toBeGreaterThan(0);
    expect(transport).toBeGreaterThan(section);
    expect(mount).toBeGreaterThan(transport);
    expect(mount).toBeLessThan(bars);
    expect(mount).toBeLessThan(sheet);
    // directly after the TransportBar wrapper closes: nothing else in between
    expect(app.slice(transport, mount)).toMatch(/\/>\s*<\/div>\s*\{\/\* \[hidden-line\] \*\/\}$/);
  });

  it("shown, the line finds the bars itself: overlay inside #lead-sheet-bars, ribbons in a box right after it", () => {
    const line = read("./HiddenLine.tsx");
    expect(line).toMatch(/document\.getElementById\("lead-sheet-bars"\)/);
    expect(line).toMatch(/el\.after\(under\)/);
    expect(line).toMatch(/createPortal\(overlay, host\)/);
    expect(line).toMatch(/createPortal\(\s*ribbons\.map/);
    // and both are undone when the line is hidden again
    expect(line).toMatch(/under\.remove\(\)/);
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
