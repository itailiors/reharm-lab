import { readFileSync } from "node:fs";
import { RULES } from "@reharm/theory-core";
import { PROOFS } from "@reharm/theory-core/testing";
import { describe, expect, it } from "vitest";

// The link-preview card and the README quote the engine's counts; keep them in step with the code
// (re-render og-image.png with the command in og-card.html after changing the card).
const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "twenty-one", "twenty-two", "twenty-three", "twenty-four", "twenty-five"];

describe("public counts", () => {
  it("the OG card states the number of rules and proven claims", () => {
    const card = read("../scripts/og-card.html");
    expect(card).toContain(`<li>${RULES.length} rules ·`);
    expect(card).toContain(`<li>${PROOFS.length} claims proven`);
  });

  it("the README's rule library states the number of rules", () => {
    const word = WORDS[RULES.length];
    expect(word, "extend WORDS").toBeDefined();
    const readme = read("../../../README.md");
    expect(readme).toContain(`${word[0].toUpperCase()}${word.slice(1)} deterministic rules.`);
  });
});
