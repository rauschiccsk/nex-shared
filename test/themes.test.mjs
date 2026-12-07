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

test("„Šedé“ is the default and a word the list does not know reads as it", () => {
  assert.deepEqual(
    THEMES.map((t) => t.id),
    ["sede", "tlmene"],
  );
  assert.equal(DEFAULT_THEME, "sede");
  assert.equal(themeOf("tlmene"), "tlmene");
  assert.equal(themeOf("neon"), "sede");
  assert.equal(themeOf(null), "sede");
});

// DEV-656 — the Director, 07.12.2026: „…to čo je teraz "Základné" premenujeme na "Šedé"“ and „názvy budú: "Šedé",
// "Tlmené", "Ostré"“. The apps keep the person's choice as the word of v0.47 — it must keep its colours.
test("⚠️ a word kept before the rename keeps the person's colours — „zakladna“ is Šedé, „ziva“ is Tlmené", () => {
  assert.equal(themeOf("zakladna"), "sede");
  assert.equal(themeOf("ziva"), "tlmene");
  const root = { dataset: {} };
  applyTheme("ziva", root);
  assert.equal(root.dataset.theme, "tlmene");
  applyTheme("zakladna", root);
  assert.equal(root.dataset.theme, "sede");
  assert.match(render(h(ThemePicker, { theme: "ziva", onChange: () => {} })), /<option value="tlmene" selected="">Tlmené<\/option>/);
});

test("the theme goes on the page as data-theme on <html>", () => {
  const root = { dataset: {} };
  applyTheme("tlmene", root);
  assert.equal(root.dataset.theme, "tlmene");
  applyTheme("neon", root);
  assert.equal(root.dataset.theme, "sede");
});

test("the picker offers every theme by its name in the app's language, the person's chosen", () => {
  const sk = render(h(ThemePicker, { theme: "tlmene", onChange: () => {} }));
  assert.match(sk, /<select aria-label="Téma"/);
  assert.match(sk, /<option value="sede">Šedé<\/option><option value="tlmene" selected="">Tlmené<\/option>/);
  const en = render(h(ThemePicker, { theme: "neon", onChange: () => {} }), "en");
  assert.match(en, /<option value="sede" selected="">Grey<\/option><option value="tlmene">Muted<\/option>/);
  const hu = render(h(ThemePicker, { theme: "sede", onChange: () => {} }), "hu");
  assert.match(hu, /<option value="sede" selected="">Szürke<\/option><option value="tlmene">Visszafogott<\/option>/);
});

test("Moje konto offers the same choice when the app keeps it", () => {
  const props = {
    user: { username: "jan", role: "user", email: "jan@firma.sk" },
    roleLabel: "Používateľ",
    onSaveProfile: async () => {},
    onChangePassword: async () => {},
  };
  const offered = render(h(MyAccountPanel, { ...props, theme: "tlmene", onThemeChange: () => {} }));
  assert.match(offered, /<h3[^>]*>Téma<\/h3>/);
  assert.match(offered, /Svetlý či tmavý režim prepína tlačidlo vpravo hore\./);
  assert.match(offered, /<option value="tlmene" selected="">Tlmené<\/option>/);
  assert.doesNotMatch(render(h(MyAccountPanel, props)), /aria-label="Téma"/);
});

test("light and dark are the mode — the switch no longer calls them a theme", () => {
  const dark = render(h(ThemeToggle, { theme: "dark", onToggle: () => {} }));
  assert.match(dark, /aria-label="Prepnúť na svetlý režim"/);
  assert.match(dark, /title="Svetlý režim"/);
  const light = render(h(ThemeToggle, { theme: "light", onToggle: () => {} }));
  assert.match(light, /aria-label="Prepnúť na tmavý režim"/);
});

test("⚠️ „Šedé“ defines no role — every role falls back to the colour its place had", () => {
  const outsideThemes = TOKENS.replace(/html(\.dark)?\[data-theme="[a-z]+"\] \{[^}]*\}/g, "");
  assert.doesNotMatch(outsideThemes, /--color-role-[a-z]+\s*:/);
  for (const role of ROLES) {
    assert.match(TOKENS, new RegExp(`@utility text-role-${role} \\{\\s*color: var\\(--color-role-${role}, var\\(--[\\w-]+\\)\\);`));
  }
});

test("⚠️ „Tlmené“ has a light and a dark form, each with its own hue for every role, none a state's", () => {
  for (const selector of ['html[data-theme="tlmene"]', 'html.dark[data-theme="tlmene"]']) {
    const colours = block(selector);
    const roles = ROLES.map((role) => colours[`--color-role-${role}`]);
    assert.ok(roles.every(Boolean), `${selector}: a role without its colour`);
    assert.equal(new Set(roles).size, ROLES.length, `${selector}: two roles share a colour`);
    const states = ["success", "error", "warning", "info"].map((s) => colours[`--color-status-${s}`]);
    assert.ok(states.every(Boolean), `${selector}: a state without its colour`);
    assert.ok(!roles.some((c) => states.includes(c)), `${selector}: a role looks like a state`);
  }
});

/** Hue (0–360) and chroma (0–1: how far from grey) of a #rrggbb colour. */
function hueOf(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { hue: (h * 60 + 360) % 360, chroma: d };
}
const apart = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

test("⚠️ in „Tlmené“ a role with a hue is at least 35° from the link, the states and every other hued role", () => {
  // v0.47.1 — the review of every page of the cockpit (06.12.2026): an orange date read as part of the amber warning
  // under it, a pink version as part of the red error beside it, a purple name as a link.
  for (const selector of ['html[data-theme="tlmene"]', 'html.dark[data-theme="tlmene"]']) {
    const colours = block(selector);
    const hued = ["name", "version", "time", "code", "number", "heading"]
      .map((role) => ({ role, ...hueOf(colours[`--color-role-${role}`]) }))
      .filter((c) => c.chroma >= 0.2);
    assert.ok(hued.length >= 2, `${selector}: Tlmené must colour something`);
    const others = [
      ["link", colours["--color-role-link"]],
      ...["success", "error", "warning", "info"].map((s) => [s, colours[`--color-status-${s}`]]),
    ].map(([name, hex]) => ({ name, hue: hueOf(hex).hue }));
    for (const role of hued) {
      for (const other of [...others, ...hued.filter((h) => h !== role).map((h) => ({ name: h.role, hue: h.hue }))]) {
        assert.ok(apart(role.hue, other.hue) >= 35, `${selector}: ${role.role} is ${Math.round(apart(role.hue, other.hue))}° from ${other.name}`);
      }
    }
  }
});

test("the library's own texts take their role: the head of a table, the version", () => {
  const table = render(h(DataTable, { columns: [{ key: "a", header: "Zákazník", render: () => "x" }], rows: [{ id: 1 }], getRowKey: (r) => r.id }));
  assert.match(table, /<tr class="[^"]*text-role-heading">/);
  assert.match(renderToStaticMarkup(h(Brand, { initials: "NM", name: "NEX Manager", version: "1.9.0" })), /text-role-version/);
});
