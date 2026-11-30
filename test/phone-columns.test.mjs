// DEV-563 — a form of the kit stands in one column on a phone; side by side only from a larger screen up.
// 30.11.2026 the cockpit moved onto the kit's newer version and its phone layout check found the password fields of
// „Moje konto“ three in a row on a 375 px screen: each field was so narrow that the eye of the password covered its
// middle. A grid with columns and no smaller-screen base is the cause — the guard asks the sources, not a list.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const SRC = new URL("../src/", import.meta.url).pathname;

/** Every `grid-cols-N` (N ≥ 2) with no breakpoint before it, as `file:line class`. */
function columnsOnAPhone() {
  const found = [];
  for (const name of readdirSync(SRC).filter((n) => n.endsWith(".tsx"))) {
    readFileSync(join(SRC, name), "utf8")
      .split("\n")
      .forEach((line, i) => {
        for (const m of line.matchAll(/(^|[\s"'`])grid-cols-([2-9]|1[0-2])\b/g)) found.push(`${name}:${i + 1} ${m[0].trim()}`);
      });
  }
  return found;
}

test("the guard reads the kit's sources", () => {
  assert.ok(readdirSync(SRC).filter((n) => n.endsWith(".tsx")).length > 20);
});

test("no grid of the kit puts columns side by side on a phone", () => {
  assert.deepEqual(columnsOnAPhone(), []);
});
