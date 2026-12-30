// DEV-1102 — on a touch screen a control is at least 24 px (WCAG 2.2 AA, 2.5.8 Target Size Minimum), not 44 px: a row
// is as low on a phone as on a computer. 30.12.2026 the Director: „Na PC to funguje ale na mobilných zariadeniach
// zostali roztiahnuté riadky“ — on the proposal of 24 px: „Súhlasím“. Reads the tokens.css the apps import.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(new URL("../dist/tokens.css", import.meta.url), "utf8");

/** The body of the one `@media (pointer: coarse)` block, braces balanced. */
function coarseBlock() {
  const start = css.indexOf("@media (pointer: coarse)");
  assert.notEqual(start, -1, "tokens.css has a rule for touch screens");
  const open = css.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    if (css[i] === "}") depth -= 1;
    if (depth === 0) return css.slice(open + 1, i);
  }
  throw new Error("the touch-screen rule is not closed");
}

test("every minimum size on a touch screen is 24 px", () => {
  const sizes = [...coarseBlock().matchAll(/(min-height|min-width)\s*:\s*([^;]+);/g)].map((m) => `${m[1]}: ${m[2].trim()}`);
  assert.deepEqual(sizes, ["min-height: 24px", "min-width: 24px", "min-height: 24px"]);
});

test("the touch-screen rule still covers the controls a finger hits and a checkbox's label", () => {
  const block = coarseBlock();
  for (const target of ['button,', '[role="button"]', '[role="tab"]', "select,", "textarea,", "summary,", "label:has(input[type=\"checkbox\"]"]) {
    assert.ok(block.includes(target), `the rule covers ${target}`);
  }
});
