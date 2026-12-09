// DEV-642 — colour themes on top of light and dark. The Director, 06.12.2026, beside a screenshot of Claude Code:
// „…chcel by som mať aj v kokpite ale aj v našich aplikáciach toršku živšie farby, dajú totiž prehľadnešiu obrazzovku …
// nechcem zahodiť túto farebnú kombináciu čo máme, len by som chcel pridať ako ďaľšie nastavenie (theme)“, „aby "tmavé"
// a "svetlé" zostali tak ako sú, a aby bolo možné potom upresniť themu“ and „aby okrem v Nastaveniach bolo možné vybrať
// theme aj vedľa režimu hore“.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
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
    ["sede", "ostre"],
  );
  assert.equal(DEFAULT_THEME, "sede");
  assert.equal(themeOf("ostre"), "ostre");
  assert.equal(themeOf("neon"), "sede");
  assert.equal(themeOf(null), "sede");
});

// DEV-656 — the Director, 07.12.2026: „…to čo je teraz "Základné" premenujeme na "Šedé"“. The apps keep the person's
// choice as a word of an earlier version — it must still mean a theme. DEV-686 (v0.51.0) — „Tlmené“ is gone: the
// Director, 08.12.2026: „Nastavenie Tlmené je zle čitateľné, prosím vyhodiť nevidím v tom zmysel. Zostane Šedé a Ostré“;
// whoever had it — or its word of v0.47, „ziva“ — has „Šedé“.
test("⚠️ a word kept before reads as a theme there is — „zakladna“, „ziva“ and „tlmene“ are Šedé", () => {
  for (const word of ["zakladna", "ziva", "tlmene"]) {
    assert.equal(themeOf(word), "sede", word);
    const root = { dataset: {} };
    applyTheme(word, root);
    assert.equal(root.dataset.theme, "sede", word);
    assert.match(render(h(ThemePicker, { theme: word, onChange: () => {} })), /<option value="sede" selected="">Šedé<\/option>/);
  }
  assert.doesNotMatch(TOKENS, /data-theme="tlmene"/);
});

test("the theme goes on the page as data-theme on <html>", () => {
  const root = { dataset: {} };
  applyTheme("ostre", root);
  assert.equal(root.dataset.theme, "ostre");
  applyTheme("neon", root);
  assert.equal(root.dataset.theme, "sede");
});

test("the picker offers every theme by its name in the app's language, the person's chosen", () => {
  const sk = render(h(ThemePicker, { theme: "ostre", onChange: () => {} }));
  assert.match(sk, /<select aria-label="Téma"/);
  assert.match(sk, /<option value="sede">Šedé<\/option><option value="ostre" selected="">Ostré<\/option><\/select>/);
  const en = render(h(ThemePicker, { theme: "neon", onChange: () => {} }), "en");
  assert.match(en, /<option value="sede" selected="">Grey<\/option><option value="ostre">Vivid<\/option><\/select>/);
  const hu = render(h(ThemePicker, { theme: "sede", onChange: () => {} }), "hu");
  assert.match(hu, /<option value="sede" selected="">Szürke<\/option><option value="ostre">Élénk<\/option><\/select>/);
});

test("Moje konto offers the same choice when the app keeps it", () => {
  const props = {
    user: { username: "jan", role: "user", email: "jan@firma.sk" },
    roleLabel: "Používateľ",
    onSaveProfile: async () => {},
    onChangePassword: async () => {},
  };
  const offered = render(h(MyAccountPanel, { ...props, theme: "ostre", onThemeChange: () => {} }));
  assert.match(offered, /<h3[^>]*>Téma<\/h3>/);
  assert.match(offered, /Svetlý či tmavý režim prepína tlačidlo vpravo hore\./);
  assert.match(offered, /<option value="ostre" selected="">Ostré<\/option>/);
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

/** Every theme that colours text — all but „Šedé“ — in its light and its dark form. */
const COLOURED = THEMES.filter((t) => t.id !== DEFAULT_THEME).flatMap((t) => [`html[data-theme="${t.id}"]`, `html.dark[data-theme="${t.id}"]`]);

test("⚠️ every colour theme has a light and a dark form, each with its own colour for every role, none a state's", () => {
  assert.equal(COLOURED.length, 2);
  for (const selector of COLOURED) {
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

test("⚠️ in every colour theme a role with a hue is at least 35° from the link, the states and every other hued role", () => {
  // v0.47.1 — the review of every page of the cockpit (06.12.2026): an orange date read as part of the amber warning
  // under it, a pink version as part of the red error beside it, a purple name as a link.
  for (const selector of COLOURED) {
    const colours = block(selector);
    const hued = ["name", "version", "time", "code", "number", "heading"]
      .map((role) => ({ role, ...hueOf(colours[`--color-role-${role}`]) }))
      .filter((c) => c.chroma >= 0.2);
    assert.ok(hued.length >= 2, `${selector}: a colour theme must colour something`);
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

// DEV-657 — the independent review of every page of the cockpit in „Ostré“ (07.12.2026): a magenta version beside a coral
// error read as one pink cluster, and a green path (a commit under „Zlyhalo“) read as success.
test("⚠️ in every colour theme the error is at least 55° from every hued role and no role is green", () => {
  for (const selector of COLOURED) {
    const colours = block(selector);
    const error = hueOf(colours["--color-status-error"]).hue;
    for (const role of ["name", "version", "time", "code", "number", "heading", "link"]) {
      const { hue, chroma } = hueOf(colours[`--color-role-${role}`]);
      if (chroma < 0.2) continue;
      assert.ok(apart(hue, error) >= 55, `${selector}: ${role} is ${Math.round(apart(hue, error))}° from the error`);
      assert.ok(hue < 60 || hue > 180, `${selector}: ${role} is green (${Math.round(hue)}°) — green says success`);
    }
  }
});

/** WCAG relative luminance and contrast of two #rrggbb colours. */
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const OSTRE = ['html[data-theme="ostre"]', 'html.dark[data-theme="ostre"]'];
const STATES = ["success", "error", "warning", "info"];

// DEV-657 — the Director, 07.12.2026, beside the cockpit in „Živá“ and Claude Code: „Je tam výrazný rozdiel, čo sa týka
// ostrosti farieb … Následne vytvoreme ostrejšie farby ako je to v Claude toto nazveme "Ostré"“.
test("⚠️ „Ostré“ reads — every role, every state's word and the grey text inside a band at least 4.5 : 1", () => {
  for (const selector of OSTRE) {
    const c = block(selector);
    for (const role of ROLES) {
      for (const bg of ["canvas", "surface", "surface-elevated", "surface-hover"]) {
        const ratio = contrast(c[`--color-role-${role}`], c[`--color-${bg}`]);
        assert.ok(ratio >= 4.5, `${selector}: ${role} on ${bg} is ${ratio.toFixed(2)} : 1`);
      }
    }
    for (const state of STATES) {
      for (const fg of [`state-${state}-fg`, "text-primary", "text-secondary", "text-muted"]) {
        const ratio = contrast(c[`--color-${fg}`], c[`--color-state-${state}-bg`]);
        assert.ok(ratio >= 4.5, `${selector}: ${fg} on the ${state} band is ${ratio.toFixed(2)} : 1`);
      }
      for (const word of [`status-${state}`, `state-${state}-fg`]) {
        const ratio = contrast(c[`--color-${word}`], c["--color-canvas"]);
        assert.ok(ratio >= 4.5, `${selector}: ${word} on the canvas is ${ratio.toFixed(2)} : 1`);
      }
    }
  }
});

test("⚠️ „Ostré“ is sharp — solid bands, pure black and white, neutral surfaces, a canvas darker than Šedé's", () => {
  for (const [form, ostre] of [
    ["light", 'html[data-theme="ostre"]'],
    ["dark", 'html.dark[data-theme="ostre"]'],
  ]) {
    const c = block(ostre);
    for (const state of STATES) {
      assert.match(c[`--color-state-${state}-bg`], /^#[0-9a-f]{6}$/, `${form}: the ${state} band is not solid`);
    }
    assert.equal(c["--color-text-primary"], form === "dark" ? "#ffffff" : "#000000", `${form}: text is not pure`);
    for (const surface of ["canvas", "surface", "surface-elevated"]) {
      const hex = c[`--color-${surface}`];
      assert.ok(hex.slice(1, 3) === hex.slice(3, 5) && hex.slice(3, 5) === hex.slice(5, 7), `${form}: ${surface} ${hex} is tinted`);
    }
    if (form === "dark") assert.ok(luminance(c["--color-canvas"]) < luminance("#0e1116"), "dark: the canvas is not darker than Šedé's");
    for (const role of ["name", "version", "link"]) {
      assert.ok(hueOf(c[`--color-role-${role}`]).chroma >= 0.5, `${form}: the ${role} of Ostré is not saturated`);
    }
  }
});

test("the library's own texts take their role: the head of a table, the version", () => {
  const table = render(h(DataTable, { columns: [{ key: "a", header: "Zákazník", render: () => "x" }], rows: [{ id: 1 }], getRowKey: (r) => r.id }));
  assert.match(table, /<tr class="[^"]*text-role-heading">/);
  assert.match(renderToStaticMarkup(h(Brand, { initials: "NM", name: "NEX Manager", version: "1.9.0" })), /text-role-version/);
});

// ── v0.50.0 (DEV-683) — every theme a whole palette ──────────────────────────────────────────────────────────────────
// The Director, 08.12.2026, beside three screenshots of the cockpit in „Šedé“, „Tlmené“ and „Ostré“: „Medzi Šedým a
// Stlmeným žiadny rozdiel, a Osté mení sa len farba pozadia. Veľký zmysel v tom takto nevidím.“ — „Tlmené“ set 19
// colours (seven words and the states), „Ostré“ 34; neither the accent, and „Tlmené“ not a single surface or text.

const GROUPS = {
  surfaces: ["canvas", "surface", "surface-elevated", "surface-hover", "surface-active"],
  borders: ["border-default", "border-strong", "border-subtle"],
  text: ["text-primary", "text-secondary", "text-muted", "text-inverse", "text-link", "text-error"],
  accent: ["accent-primary", "accent-primary-hover", "accent-primary-active", "accent-focus", "accent-text", "version-text"],
  states: [
    ...["success", "warning", "error", "info", "muted"].flatMap((s) => [`state-${s}-bg`, `state-${s}-fg`]),
    ...STATES.map((s) => `status-${s}`),
  ],
  roles: ROLES.map((role) => `role-${role}`),
  levels: ["level-1", "level-2", "level-3"],
  decision: ["decision", "decision-solid", "decision-solid-hover"],
  buttons: ["success-solid", "success-solid-hover", "danger-solid", "danger-solid-hover"],
  ramp: [...["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"].map((step) => `primary-${step}`), "primary"],
  categories: [1, 2, 3, 4, 5, 6].flatMap((n) => [`category-${n}`, `category-${n}-solid`]),
  // DEV-700: the messages of a conversation — the person's and the agent's.
  chat: ["own", "agent"].flatMap((who) => [`chat-${who}-bg`, `chat-${who}-fg`, `chat-${who}-border`]),
};
const SEDE = { light: block("@theme"), dark: block("html.dark") };
const THEMED = THEMES.filter((t) => t.id !== DEFAULT_THEME).flatMap((t) => [
  ["light", `html[data-theme="${t.id}"]`],
  ["dark", `html.dark[data-theme="${t.id}"]`],
]);

test("⚠️ every theme but „Šedé“ sets every colour of every group, in its light and its dark form", () => {
  assert.equal(THEMED.length, 2);
  for (const [, selector] of THEMED) {
    const colours = block(selector);
    for (const [group, names] of Object.entries(GROUPS)) {
      const missing = names.filter((name) => !colours[`--color-${name}`]);
      assert.deepEqual(missing, [], `${selector}: ${group} without ${missing.join(", ")}`);
    }
  }
});

test("⚠️ „Šedé“ sets every colour but the roles — the levels, the decision and the categories as those places had them", () => {
  for (const [form, colours] of Object.entries(SEDE)) {
    for (const [group, names] of Object.entries(GROUPS)) {
      if (group === "roles") continue;
      if (group === "ramp" && form === "dark") continue; // Šedé's violet ramp is one for both modes (`@theme`)
      const missing = names.filter((name) => !colours[`--color-${name}`]);
      assert.deepEqual(missing, [], `Šedé ${form}: ${group} without ${missing.join(", ")}`);
    }
  }
  assert.deepEqual(
    GROUPS.levels.map((name) => SEDE.dark[`--color-${name}`]),
    ["#d8b4fe", "#fde047", "#93c5fd"],
    "the plan of the cockpit in Šedé — purple, yellow, blue, as it was",
  );
});

test("⚠️ every theme differs from „Šedé“ at first glance — its canvas, its text, its accent and something in every group", () => {
  for (const [form, selector] of THEMED) {
    const colours = block(selector);
    const sede = SEDE[form];
    for (const name of ["canvas", "text-primary", "accent-primary"]) {
      assert.notEqual(colours[`--color-${name}`], sede[`--color-${name}`], `${selector}: ${name} is Šedé's`);
    }
    for (const [group, names] of Object.entries(GROUPS)) {
      if (group === "roles") continue; // Šedé has none — every role of a theme is its own
      // A colour Šedé sets once for both modes (its ramp, in `@theme`) is compared with that one.
      const own = names.filter((name) => colours[`--color-${name}`] !== (sede[`--color-${name}`] ?? SEDE.light[`--color-${name}`]));
      assert.ok(own.length > 0, `${selector}: ${group} is all Šedé's`);
    }
  }
});

test("⚠️ every theme but „Šedé“ reads — each word at least 4.5 : 1 on each surface, white on its buttons too", () => {
  const words = [
    "text-primary",
    "text-secondary",
    "text-muted",
    "text-link",
    "text-error",
    "accent-text",
    ...GROUPS.roles,
    ...GROUPS.levels,
    "decision",
    ...[1, 2, 3, 4, 5, 6].map((n) => `category-${n}`),
    ...STATES.map((s) => `status-${s}`),
    ...STATES.map((s) => `state-${s}-fg`),
  ];
  for (const [, selector] of THEMED) {
    const c = block(selector);
    for (const word of words) {
      for (const bg of ["canvas", "surface", "surface-elevated", "surface-hover"]) {
        const ratio = contrast(c[`--color-${word}`], c[`--color-${bg}`]);
        assert.ok(ratio >= 4.5, `${selector}: ${word} on ${bg} is ${ratio.toFixed(2)} : 1`);
      }
    }
    // The apps' buttons are `bg-primary-600 hover:bg-primary-500` under white text.
    const buttons = ["accent-primary", "accent-primary-hover", "accent-primary-active", "decision-solid", "decision-solid-hover", ...GROUPS.buttons];
    for (const button of [...buttons, "primary-600", "primary-500"]) {
      const ratio = contrast("#ffffff", c[`--color-${button}`]);
      assert.ok(ratio >= 4.5, `${selector}: white on ${button} is ${ratio.toFixed(2)} : 1`);
    }
    // A word of the ramp: `text-primary-700` in light, `dark:text-primary-400` in dark.
    const word = selector.startsWith("html.dark") ? "primary-400" : "primary-700";
    for (const bg of ["canvas", "surface", "surface-elevated", "surface-hover"]) {
      const ratio = contrast(c[`--color-${word}`], c[`--color-${bg}`]);
      assert.ok(ratio >= 4.5, `${selector}: ${word} on ${bg} is ${ratio.toFixed(2)} : 1`);
    }
  }
});

test("⚠️ in every theme the levels of a tree are 35° apart and the categories 30°", () => {
  for (const [selector, c] of [["Šedé light", SEDE.light], ["Šedé dark", SEDE.dark], ...THEMED.map(([, s]) => [s, block(s)])]) {
    for (const [names, least] of [
      [GROUPS.levels, 35],
      [[1, 2, 3, 4, 5, 6].map((n) => `category-${n}`), 30],
    ]) {
      const hues = names.map((name) => ({ name, hue: hueOf(c[`--color-${name}`]).hue }));
      for (const a of hues) {
        for (const b of hues.filter((h) => h !== a)) {
          assert.ok(apart(a.hue, b.hue) >= least, `${selector}: ${a.name} is ${Math.round(apart(a.hue, b.hue))}° from ${b.name}`);
        }
      }
    }
  }
});

// The independent review of the three themes (08.12.2026): in „Tlmené“ and „Ostré“ the teal dot of „prebieha“ (info)
// read as the green of „v poriadku“ (success) — 34° apart in „Tlmené“ light.
test("⚠️ in every theme success and info are at least 55° apart — „v poriadku“ never reads as „prebieha“", () => {
  for (const [selector, c] of [["Šedé light", SEDE.light], ["Šedé dark", SEDE.dark], ...THEMED.map(([, s]) => [s, block(s)])]) {
    for (const [a, b] of [["status-success", "status-info"], ["state-success-fg", "state-info-fg"]]) {
      const gap = apart(hueOf(c[`--color-${a}`]).hue, hueOf(c[`--color-${b}`]).hue);
      assert.ok(gap >= 55, `${selector}: ${a} is ${Math.round(gap)}° from ${b}`);
    }
  }
});

test("⚠️ the library's own words in the accent take its word colour, not the button's", () => {
  const sources = readdirSync(new URL("../src/", import.meta.url)).filter((f) => f.endsWith(".tsx"));
  const found = sources.filter((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8").includes("text-[var(--color-accent-primary)]"));
  assert.deepEqual(found, []);
});

// v0.50.1 — the library's own parts take their colours from the theme too: after v0.50.0 the danger button
// (`Button`, `IconButton`), a field with an error (`Input`, `Select`) and the error of `LoginForm` kept Tailwind's red,
// which no theme changes — the check of NEX Studio Visual 5.28.0 found it in its live bundle.
test("⚠️ no part of the library writes a colour of Tailwind's palette — every colour comes from the theme", () => {
  const hue = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
  const utility = "text|bg|border(?:-[trblxy])?|ring|ring-offset|from|via|to|fill|stroke|outline|decoration|divide|placeholder|accent|caret|shadow";
  const palette = new RegExp(`(?<![\\w-])(?:${utility})-(?:${hue})-(?:50|[1-9]00|950)(?:/\\d+)?(?![\\w-])`, "g");
  assert.deepEqual("bg-red-600 hover:border-l-amber-500/40 text-[var(--color-x)]".match(palette), ["bg-red-600", "border-l-amber-500/40"]);
  const sources = readdirSync(new URL("../src/", import.meta.url)).filter((f) => /\.(ts|tsx)$/.test(f));
  const found = sources.flatMap((f) =>
    (readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8").match(palette) ?? []).map((c) => `${f}: ${c}`),
  );
  assert.deepEqual(found, []);
});

// DEV-685 — the Director, 08.12.2026, beside Riadiace centrum after 5.28.1: „Poradca z modrej farby sa stal zelený prosím
// dať tam modrú farbu.“ The sixth category is Poradca's blue in every theme.
test("⚠️ the sixth category is blue in every theme — Poradca's colour", () => {
  for (const [selector, c] of [["Šedé light", SEDE.light], ["Šedé dark", SEDE.dark], ...THEMED.map(([, s]) => [s, block(s)])]) {
    for (const name of ["category-6", "category-6-solid"]) {
      const { hue, chroma } = hueOf(c[`--color-${name}`]);
      assert.ok(hue >= 205 && hue <= 235 && chroma >= 0.3, `${selector}: ${name} ${c[`--color-${name}`]} is not blue (${Math.round(hue)}°)`);
    }
  }
});

// DEV-700 — 09.12.2026 NEX Finance, Dynamické výkazy: the person's message stood in the accent with white words, as the
// buttons „Nový rozhovor“ and „Odoslať“ beside it. The Director: „Prompt ktorý som zadal má takú istú farbu ako
// tlačidlo, je to mätúce.“
test("⚠️ a message of a conversation reads and is never a button — in every theme and mode", () => {
  const BUTTONS = ["accent-primary", "primary-600", "decision-solid", "success-solid", "danger-solid"];
  for (const [label, c] of [["Šedé light", SEDE.light], ["Šedé dark", SEDE.dark], ...THEMED.map(([, s]) => [s, block(s)])]) {
    const colour = (name) => c[`--color-${name}`] ?? SEDE.light[`--color-${name}`];
    for (const who of ["own", "agent"]) {
      const ratio = contrast(colour(`chat-${who}-fg`), colour(`chat-${who}-bg`));
      assert.ok(ratio >= 4.5, `${label}: the ${who} message's words ${ratio.toFixed(2)} : 1`);
    }
    assert.notEqual(colour("chat-own-bg"), colour("chat-agent-bg"), `${label}: the person's and the agent's alike`);
    for (const button of BUTTONS) {
      const ratio = contrast(colour("chat-own-bg"), colour(button));
      assert.ok(ratio >= 2.5, `${label}: the person's message ${ratio.toFixed(2)} : 1 from the button colour ${button}`);
    }
  }
});
