import type { PageReading } from "./api";

/** Bars a line in the Type-the-changes box: one phrase of a lead sheet, so line 2 starts at bar 5. */
const BARS_A_LINE = 4;

/**
 * What the chord reader found, written the way Type the changes reads it: `|` between bars, four
 * bars a line, `/` for a bar where the chord rings on, and a leading `3/4` when the page isn't in 4/4.
 */
export function pageText({ bars, meter }: Pick<PageReading, "bars" | "meter">): string {
  const lines: string[] = [];
  for (let i = 0; i < bars.length; i += BARS_A_LINE) {
    lines.push(`${bars.slice(i, i + BARS_A_LINE).map((b) => b.trim() || "/").join(" | ")} |`);
  }
  const time = meter.trim();
  return /^[2-6]\/[48]$/.test(time) && time !== "4/4" ? `${time} ${lines.join("\n")}` : lines.join("\n");
}

/** "bars 5 (line 2) and 12 (line 3)": where to look in the box. */
export function whereBars(bars: number[]): string {
  const at = bars.map((n) => `${n} (line ${Math.ceil(n / BARS_A_LINE)})`);
  const list = at.length > 1 ? `${at.slice(0, -1).join(", ")} and ${at[at.length - 1]}` : at[0];
  return `bar${bars.length > 1 ? "s" : ""} ${list}`;
}
