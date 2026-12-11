// DEV-678, DEV-679 — the settings read by their state in colour and word, in tabs by category.
//
// 08.12.2026 (Nastavenia → Systém in NEX Studio Visual 5.26.0 and in NEX Finance 0.1.1): one long grey list, each
// setting with its variable and its value type (STRING, INT), no colour of the theme. Director: „Nastavenia v každej
// aplikácie sú neprehladné, monolitné, nepoužívajú žiadné farby, nepozerajúc na to, že mám nastavené ostré farby“ —
// „…uprednostnil by som nejaké riešenie, aby boli tie systémové parametre rozdelené do kariet.“ — „Súhlasím, implementuj
// DEV-678, DEV-679 a DEV-680.“ Runs on the built bundle.
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { SystemSettingsPanel } from "../dist/index.js";

const setting = (over) => ({
  key: "github_owner",
  value: "rauschiccsk",
  value_type: "string",
  label: "Vlastník repozitárov",
  description: null,
  unit: null,
  updated_at: null,
  updated_by: null,
  updated_by_username: null,
  is_default: true,
  ...over,
});

const GITHUB = { id: "github", label: "GitHub", description: "", prefixes: ["github_"] };
const PORTS = { id: "ports", label: "Rozsah portov", description: "", prefixes: ["port_"] };

function panel(settings, categories = [GITHUB, PORTS]) {
  return renderToStaticMarkup(
    createElement(SystemSettingsPanel, { settings, categories, canEdit: true, onSave: async (k, v) => ({ ...settings[0], value: v }) }),
  );
}

const ROWS = [
  setting({}),
  setting({ key: "github_private_branch_protection", value: "false", value_type: "bool", label: "Ochrana vetvy", is_default: false, updated_by_username: "zoltan" }),
  setting({ key: "port_block_size", value: "10", value_type: "int", label: "Veľkosť bloku portov" }),
];

test("the value type is not shown and the variable stands once", () => {
  const html = panel([setting({ value_type: "float", key: "github_ratio", label: "Pomer", value: "0.5" })], [GITHUB]);

  assert.doesNotMatch(html, />float</);
  assert.equal(html.split(">github_ratio<").length - 1, 1);
});

test("each setting says its state in colour and word: default, changed", () => {
  const html = panel(ROWS);

  assert.match(html, /data-state="default"[^>]*border-l-\[var\(--color-border-default\)\]/);
  assert.match(html, /data-badge="default"[^>]*>predvolené</);
  assert.match(html, /data-state="changed"[^>]*border-l-\[var\(--color-state-success-fg\)\]/);
  assert.match(html, /data-badge="changed"[^>]*bg-\[var\(--color-state-success-bg\)\][^>]*>zmenené</);
});

test("the head of the category is in the accent of the theme and counts what is changed", () => {
  const html = panel(ROWS);

  assert.match(html, /border-l-4 border-\[var\(--color-accent-primary\)\]/);
  assert.match(html, /data-count="changed"[^>]*>zmenené 1 z 2</);
  // DEV-726 — the count of changed settings is green like the changed rows.
  assert.match(html, /data-count="changed"[^>]*text-\[var\(--color-state-success-fg\)\]/);
});

test("categories with settings are tabs in their order with their counts; the first one is open", () => {
  const html = panel(ROWS);

  const tabs = [...html.matchAll(/role="tab" aria-selected="(true|false)" data-category="([^"]+)"[^>]*><span>([^<]+)<\/span><span[^>]*>(\d+)</g)].map(
    (m) => [m[2], m[3], m[4], m[1]],
  );
  assert.deepEqual(tabs, [
    ["github", "GitHub", "2", "true"],
    ["ports", "Rozsah portov", "1", "false"],
  ]);
  assert.match(html, /role="tabpanel" aria-label="GitHub"/);
  assert.doesNotMatch(html, /Veľkosť bloku portov/, "only the open tab's settings are drawn");
});

test("settings no category claims are the last tab, „Ostatné“", () => {
  const html = panel([...ROWS, setting({ key: "zzz_other", label: "Iné" })]);

  const ids = [...html.matchAll(/data-category="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ["github", "ports", "other"]);
});

test("a single category has no tabs", () => {
  const html = panel([setting({})], [GITHUB]);

  assert.doesNotMatch(html, /role="tablist"/);
  assert.match(html, /Vlastník repozitárov/);
});
