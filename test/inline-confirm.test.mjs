// DEV-1280 — a confirmation in a table row is drawn by the library's buttons: the confirming one red by the theme
// (`danger`), the other one `secondary`. 28.12.2026 the card of NEX Manager „Tlačidlo ‚Vymazať‘ v potvrdení vymazania
// modulu“ failed at three customers: the module's dialog had the library's red „Vymazať“ (220, 38, 38, 37 px), the
// confirmation in Nastavenia → Používatelia a small see-through „Áno“ with red text (23 px) styled by the panel itself,
// and Relácie the same. The Director, on fixing it in the library first: „súhlasím“.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Button, ConfirmInline } from "../dist/index.js";

const SOURCES = new URL("../src/", import.meta.url);

/** Each button of the markup: its class and its text. */
function buttons(html) {
  return [...html.matchAll(/<button[^>]* class="([^"]*)"[^>]*>([^<]*)<\/button>/g)].map((m) => ({ cls: m[1], text: m[2] }));
}

function classOf(element) {
  return buttons(renderToStaticMarkup(element))[0].cls;
}

test("the confirming button is the library's red one and the other is secondary, both small for a row", () => {
  const html = renderToStaticMarkup(
    h(ConfirmInline, {
      question: "Naozaj vymazať?",
      confirmLabel: "Vymazať",
      cancelLabel: "Zrušiť",
      onConfirm: () => {},
      onCancel: () => {},
    }),
  );

  assert.match(html, />Naozaj vymazať\?</);
  assert.deepEqual(buttons(html), [
    { cls: classOf(h(Button, { variant: "danger", size: "sm" }, "x")), text: "Vymazať" },
    { cls: classOf(h(Button, { variant: "secondary", size: "sm" }, "x")), text: "Zrušiť" },
  ]);
});

test("while the answer is on its way both buttons are greyed and say why", () => {
  const html = renderToStaticMarkup(
    h(ConfirmInline, {
      question: "Zrušiť reláciu?",
      confirmLabel: "Áno",
      cancelLabel: "Nie",
      onConfirm: () => {},
      onCancel: () => {},
      busy: true,
    }),
  );
  const greyed = [...html.matchAll(/<button([^>]*)>/g)].map((m) => m[1]);

  assert.equal(greyed.length, 2);
  for (const attributes of greyed) {
    assert.match(attributes, / disabled=""/);
    assert.match(attributes, / title="Pracujem…"/);
  }
});

/** The catalog's keys of a confirmation question (`….confirm…`), read from the Slovak catalog. */
function confirmationKeys() {
  const catalog = readFileSync(new URL("locales/sk.ts", SOURCES), "utf8");
  return [...catalog.matchAll(/^\s*"([a-zA-Z]+\.confirm[A-Za-z]*)":/gm)].map((m) => m[1]);
}

test("every confirmation question of the library is asked by the shared confirmation, none by buttons of its own", () => {
  const keys = confirmationKeys();
  assert.ok(keys.length >= 2, `the confirmation questions were found: ${keys}`);
  const files = readdirSync(SOURCES).filter((name) => name.endsWith(".tsx"));
  const asked = [];
  const elsewhere = [];
  for (const name of files) {
    const source = readFileSync(new URL(name, SOURCES), "utf8");
    for (const key of keys) {
      const uses = source.split(`t("${key}")`).length - 1;
      const shared = source.split(`question={t("${key}")}`).length - 1;
      if (uses > 0) asked.push(key);
      if (uses !== shared) elsewhere.push(`${name}: ${key}`);
    }
  }

  assert.deepEqual(elsewhere, []);
  assert.deepEqual([...new Set(asked)].sort(), [...keys].sort(), "every confirmation question is used somewhere");
});
