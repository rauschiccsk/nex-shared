#!/usr/bin/env node
// DEV-1330 — every release section of CHANGELOG.md opens with a block for the Manažér: the person who founds a new
// version of an app in the cockpit and decides whether to take the library's upgrade. The cockpit shows him this block
// instead of the technical entry, so it speaks plain Slovak and carries no names from the code:
//
//   ## v1.2.3
//   Pre Manažéra: <1–3 sentences: what people using an app on the library notice after the upgrade>
//   Mení správanie: áno | nie
//   Aplikácia doplní: <what the app itself has to add or change> | nič
//
//   <the technical entry, as before>
//
//   node scripts/check-changelog-manager-notes.mjs     (exit 1 and the problems, one per line)
//
// The block is required in the section of the version in package.json and in every section newer than
// REQUIRED_AFTER — the oldest version a cockpit project stood on when the rule came; older sections may go without.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Sections newer than this version must carry the block (the oldest pin of a cockpit project on 01.01.2027). */
export const REQUIRED_AFTER = "0.19.0";

/** The three lines of the block, in their order. */
export const FIELDS = ["Pre Manažéra:", "Mení správanie:", "Aplikácia doplní:"];

/** The same heading the cockpit splits the changelog by (nex-studio-visual, nexshared.py `_SECTION_RE`). */
const HEADING = /^## v(\d+\.\d+\.\d+)\s*$/;
const BEHAVIOUR = ["áno", "nie"];

/** What gives a name from the code away in a sentence for the Manažér. */
const CODE_SIGNS = [
  [/`/, "a backtick"],
  [/\[[^\]]*\]/, "a [tag]"],
  [/(^|\s)\/\S|\S\/\S/, "a path with a slash"],
  [/_/, "a name with an underscore"],
  [/\p{Ll}\p{Lu}/u, "a name with a capital letter inside (camelCase)"],
];

function versionKey(version) {
  return version.split(".").map(Number);
}

/** Negative when a < b, zero when equal, positive when a > b. */
export function compareVersions(a, b) {
  const [ka, kb] = [versionKey(a), versionKey(b)];
  for (let i = 0; i < 3; i += 1) if (ka[i] !== kb[i]) return ka[i] - kb[i];
  return 0;
}

/** The `## vX.Y.Z` sections — `{version, lines}`, the lines under the heading up to the next one. */
export function sections(text) {
  const out = [];
  for (const line of text.split("\n")) {
    const heading = HEADING.exec(line);
    if (heading) out.push({ version: heading[1], lines: [] });
    else if (out.length) out.at(-1).lines.push(line);
  }
  return out;
}

/** What is wrong with one section's block; `present` says whether the section has any line of it. */
export function blockProblems(lines) {
  const opening = lines.filter((line) => line.trim() !== "").slice(0, FIELDS.length);
  const present = lines.some((line) => FIELDS.some((field) => line.startsWith(field)));
  if (!present) return { present, problems: ["has no block for the Manažér (Pre Manažéra / Mení správanie / Aplikácia doplní)"] };
  const problems = [];
  FIELDS.forEach((field, i) => {
    const line = opening[i] ?? "";
    if (!line.startsWith(field)) {
      problems.push(`line ${i + 1} under the heading must be "${field} …"`);
      return;
    }
    const value = line.slice(field.length).trim();
    if (!value) problems.push(`"${field}" is empty`);
    if (field === "Mení správanie:" && value && !BEHAVIOUR.includes(value))
      problems.push(`"Mení správanie:" is "${value}", not exactly áno or nie`);
    if (field !== "Mení správanie:")
      for (const [sign, what] of CODE_SIGNS) if (sign.test(value)) problems.push(`"${field}" contains ${what}`);
  });
  return { present, problems };
}

/** Every problem of the changelog for package version *version*, as `vX.Y.Z: …` lines; empty when it passes. */
export function checkChangelog(text, version, requiredAfter = REQUIRED_AFTER) {
  const all = sections(text);
  if (!all.length) return ["CHANGELOG.md has no ## vX.Y.Z section"];
  const problems = [];
  if (!all.some((s) => s.version === version)) problems.push(`v${version}: CHANGELOG.md has no section for the package version`);
  for (const { version: v, lines } of all) {
    const required = v === version || compareVersions(v, requiredAfter) > 0;
    const { present, problems: found } = blockProblems(lines);
    if (present || required) problems.push(...found.map((p) => `v${v}: ${p}`));
  }
  return problems;
}

function main() {
  const root = new URL("../", import.meta.url);
  const version = JSON.parse(readFileSync(new URL("package.json", root), "utf8")).version;
  if (!version) {
    console.error("package.json has no version");
    process.exit(1);
  }
  const problems = checkChangelog(readFileSync(new URL("CHANGELOG.md", root), "utf8"), version);
  if (problems.length) {
    console.error(`CHANGELOG.md — the block for the Manažér (DEV-1330):\n${problems.join("\n")}`);
    process.exit(1);
  }
  console.log(`CHANGELOG.md: v${version} and every section newer than v${REQUIRED_AFTER} open with the block for the Manažér`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
