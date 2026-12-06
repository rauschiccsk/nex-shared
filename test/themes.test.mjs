// DEV-642 — colour themes on top of light and dark. The Director, 06.12.2026, beside a screenshot of Claude Code:
// „…chcel by som mať aj v kokpite ale aj v našich aplikáciach toršku živšie farby, dajú totiž prehľadnešiu obrazzovku …
// nechcem zahodiť túto farebnú kombináciu čo máme, len by som chcel pridať ako ďaľšie nastavenie (theme)“, „aby "tmavé"
// a "svetlé" zostali tak ako sú, a aby bolo možné potom upresniť themu“ and „aby okrem v Nastaveniach bolo možné vybrať
// theme aj vedľa režimu hore“.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  applyTheme,
  Brand,
  DataTable,
  DEFAULT_THEME,
  I18nProvider,
  MyAccountPanel,
  THEMES,
  themeOf,
  ThemePicker,
  ThemeToggle,
} from "../dist/index.js";

const TOKENS = readFileSync(new URL("../dist/tokens.css", import.meta.url), "utf8");
const ROLES = ["name", "version", "time", "code", "number", "heading", "link"];

function render(element, language = "sk") {
  return renderToStaticMarkup(h(I18nProvider, { language }, element));
}

/** The declarations of one CSS block, by its selector. */
function block(selector) {
  const at = TOKENS.indexOf(`${selector} {`);
  assert.ok(at >= 0, `no block ${selector}`);
  const body = TOKENS.slice(at + selector.length + 2, TOKENS.indexOf("}", at));
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

test("„Základná“ is the default and a word the list does not know reads as it", () => {
  assert.deepEqual(
    THEMES.map((t) => t.id),
    ["zakladna", "ziva"],
  );
  assert.equal(DEFAULT_THEME, "zakladna");
  assert.equal(themeOf("ziva"), "ziva");
  assert.equal(themeOf("neon"), "zakladna");
  assert.equal(themeOf(null), "zakladna");
});

test("the theme goes on the page as data-theme on <html>", () => {
  const root = { dataset: {} };
  applyTheme("ziva", root);
  assert.equal(root.dataset.theme, "ziva");
  applyTheme("neon", root);
  assert.equal(root.dataset.theme, "zakladna");
});

test("the picker offers every theme by its name in the app's language, the person's chosen", () => {
  const sk = render(h(ThemePicker, { theme: "ziva", onChange: () => {} }));
  assert.match(sk, /<select aria-label="Téma"/);
  assert.match(sk, /<option value="zakladna">Základná<\/option><option value="ziva" selected="">Živá<\/option>/);
  const en = render(h(ThemePicker, { theme: "neon", onChange: () => {} }), "en");
  assert.match(en, /<option value="zakladna" selected="">Basic<\/option><option value="ziva">Vivid<\/option>/);
});

test("Moje konto offers the same choice when the app keeps it", () => {
  const props = {
    user: { username: "jan", role: "user", email: "jan@firma.sk" },
    roleLabel: "Používateľ",
    onSaveProfile: async () => {},
    onChangePassword: async () => {},
  };
  const offered = render(h(MyAccountPanel, { ...props, theme: "ziva", onThemeChange: () => {} }));
  assert.match(offered, /<h3[^>]*>Téma<\/h3>/);
  assert.match(offered, /Svetlý či tmavý režim prepína tlačidlo vpravo hore\./);
  assert.match(offered, /<option value="ziva" selected="">Živá<\/option>/);
  assert.doesNotMatch(render(h(MyAccountPanel, props)), /aria-label="Téma"/);
});

test("light and dark are the mode — the switch no longer calls them a theme", () => {
  const dark = render(h(ThemeToggle, { theme: "dark", onToggle: () => {} }));
  assert.match(dark, /aria-label="Prepnúť na svetlý režim"/);
  assert.match(dark, /title="Svetlý režim"/);
  const light = render(h(ThemeToggle, { theme: "light", onToggle: () => {} }));
  assert.match(light, /aria-label="Prepnúť na tmavý režim"/);
});

test("⚠️ „Základná“ defines no role — every role falls back to the colour its place had", () => {
  const outsideThemes = TOKENS.replace(/html(\.dark)?\[data-theme="[a-z]+"\] \{[^}]*\}/g, "");
  assert.doesNotMatch(outsideThemes, /--color-role-[a-z]+\s*:/);
  for (const role of ROLES) {
    assert.match(TOKENS, new RegExp(`@utility text-role-${role} \\{\\s*color: var\\(--color-role-${role}, var\\(--[\\w-]+\\)\\);`));
  }
});

test("⚠️ „Živá“ has a light and a dark form, each with its own hue for every role, none a state's", () => {
  for (const selector of ['html[data-theme="ziva"]', 'html.dark[data-theme="ziva"]']) {
    const colours = block(selector);
    const roles = ROLES.map((role) => colours[`--color-role-${role}`]);
    assert.ok(roles.every(Boolean), `${selector}: a role without its colour`);
    assert.equal(new Set(roles).size, ROLES.length, `${selector}: two roles share a colour`);
    const states = ["success", "error", "warning", "info"].map((s) => colours[`--color-status-${s}`]);
    assert.ok(states.every(Boolean), `${selector}: a state without its colour`);
    assert.ok(!roles.some((c) => states.includes(c)), `${selector}: a role looks like a state`);
  }
});

test("the library's own texts take their role: the head of a table, the version", () => {
  const table = render(h(DataTable, { columns: [{ key: "a", header: "Zákazník", render: () => "x" }], rows: [{ id: 1 }], getRowKey: (r) => r.id }));
  assert.match(table, /<tr class="[^"]*text-role-heading">/);
  assert.match(renderToStaticMarkup(h(Brand, { initials: "NM", name: "NEX Manager", version: "1.9.0" })), /text-role-version/);
});
