// DEV-1330 — every release section opens with the block for the Manažér, in plain Slovak and without names from the
// code; the cockpit shows him this block instead of the technical entry when it offers the library's upgrade.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { FIELDS, REQUIRED_AFTER, checkChangelog } from "../scripts/check-changelog-manager-notes.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

const BLOCK = [
  "Pre Manažéra: Sivé tlačidlo Uložiť povie dôvod, prečo sa zatiaľ nedá uložiť.",
  "Mení správanie: áno",
  "Aplikácia doplní: dôvod pri sivom tlačidle Uložiť",
];
const TECHNICAL = ["- `[nové]` **Sivé „Uložiť“ povie dôvod** (DEV-1296). `SaveBar` má vlastnosť `blockedReason`."];
const NO_BLOCK = "has no block for the Manažér (Pre Manažéra / Mení správanie / Aplikácia doplní)";

/** A changelog with a newer and an older section; *newer* are the lines under the newer heading. */
function changelog(newer, older = TECHNICAL) {
  return ["# Changelog", "", "## v9.0.0", ...newer, "", "## v0.0.1", ...older, ""].join("\n");
}

test("the block opens the package version's section and every section after the cut-off", () => {
  const version = JSON.parse(read("../package.json")).version;

  assert.deepEqual(checkChangelog(read("../CHANGELOG.md"), version), []);
});

test("a section that opens with the three lines passes, and an old section without them", () => {
  assert.deepEqual(checkChangelog(changelog([...BLOCK, "", ...TECHNICAL]), "9.0.0"), []);
});

test("the package version's section without the block is refused, even before the cut-off", () => {
  assert.deepEqual(checkChangelog(changelog([...BLOCK, ...TECHNICAL]), "0.0.1", "0.0.1"), [`v0.0.1: ${NO_BLOCK}`]);
});

test("a section after the cut-off without the block is refused", () => {
  assert.deepEqual(checkChangelog(changelog(TECHNICAL), "9.0.0"), [`v9.0.0: ${NO_BLOCK}`]);
  assert.deepEqual(checkChangelog(changelog(TECHNICAL, [...BLOCK, ...TECHNICAL]), "0.0.1", "0.0.0"), [`v9.0.0: ${NO_BLOCK}`]);
});

test("a package version without a section is refused", () => {
  assert.deepEqual(checkChangelog(changelog([...BLOCK, ...TECHNICAL]), "9.1.0"), [
    "v9.1.0: CHANGELOG.md has no section for the package version",
  ]);
});

test("a changelog without any section is refused", () => {
  assert.deepEqual(checkChangelog("# Changelog\n", "9.0.0"), ["CHANGELOG.md has no ## vX.Y.Z section"]);
});

test("the block without one of its lines is refused", () => {
  for (const missing of [0, 1, 2]) {
    const lines = BLOCK.filter((_, i) => i !== missing);
    const problems = checkChangelog(changelog([...lines, "", ...TECHNICAL]), "9.0.0");

    assert.ok(problems.includes(`v9.0.0: line ${missing + 1} under the heading must be "${FIELDS[missing]} …"`), problems.join("\n"));
  }
});

test("the block below the technical entry is refused", () => {
  assert.deepEqual(checkChangelog(changelog([...TECHNICAL, ...BLOCK]), "9.0.0"), [
    'v9.0.0: line 1 under the heading must be "Pre Manažéra: …"',
    'v9.0.0: line 2 under the heading must be "Mení správanie: …"',
    'v9.0.0: line 3 under the heading must be "Aplikácia doplní: …"',
  ]);
});

test("Mení správanie is exactly áno or nie", () => {
  for (const value of ["Áno", "áno.", "možno", "áno, trochu"]) {
    assert.deepEqual(checkChangelog(changelog([BLOCK[0], `Mení správanie: ${value}`, BLOCK[2]]), "9.0.0"), [
      `v9.0.0: "Mení správanie:" is "${value}", not exactly áno or nie`,
    ]);
  }
  assert.deepEqual(checkChangelog(changelog([BLOCK[0], "Mení správanie: nie", BLOCK[2]]), "9.0.0"), []);
});

test("empty values are refused", () => {
  assert.deepEqual(checkChangelog(changelog(["Pre Manažéra:", "Mení správanie:", "Aplikácia doplní: "]), "9.0.0"), [
    'v9.0.0: "Pre Manažéra:" is empty',
    'v9.0.0: "Mení správanie:" is empty',
    'v9.0.0: "Aplikácia doplní:" is empty',
  ]);
});

test("a name from the code is refused in both sentences", () => {
  for (const [sentence, what] of [
    ["Pole má novú vlastnosť `dovod`.", "a backtick"],
    ["Nová voľba [vzhľad] pre tlačidlá.", "a [tag]"],
    ["Farby sú v src/tokens.css.", "a path with a slash"],
    ["Prehľad berie dáta z /guide/feedback.", "a path with a slash"],
    ["Nastavenie s allow_empty sa uloží prázdne.", "a name with an underscore"],
    ["Riadok pod formulárom SaveBar má dôvod.", "a name with a capital letter inside (camelCase)"],
    ["Pole má vlastnosť blockedReason.", "a name with a capital letter inside (camelCase)"],
  ]) {
    assert.deepEqual(checkChangelog(changelog([`Pre Manažéra: ${sentence}`, BLOCK[1], BLOCK[2]]), "9.0.0"), [
      `v9.0.0: "Pre Manažéra:" contains ${what}`,
    ]);
    assert.deepEqual(checkChangelog(changelog([BLOCK[0], BLOCK[1], `Aplikácia doplní: ${sentence}`]), "9.0.0"), [
      `v9.0.0: "Aplikácia doplní:" contains ${what}`,
    ]);
  }
});

test("plain Slovak passes — quotes, arrows, capitals of a name, numbers", () => {
  const sentence = "Nastavenia → Systém ukáže v NEX Manageri „✓ Uložené“ do 3 s, aj v téme Šedé (sk, en, hu).";

  assert.deepEqual(checkChangelog(changelog([`Pre Manažéra: ${sentence}`, BLOCK[1], BLOCK[2]]), "9.0.0"), []);
});

test("the cut-off is the oldest version a cockpit project stood on when the rule came", () => {
  assert.equal(REQUIRED_AFTER, "0.19.0");
});
